/** Ported from @effect/platform-node-shared@4.2.2. */
import * as Crypto from "node:crypto"
import * as NFS from "node:fs"
import * as OS from "node:os"
import * as Path from "node:path"
import * as BI from "effect/BigInt"
import * as ByteSize from "effect/ByteSize"
import * as Cause from "effect/Cause"
import * as Effect from "effect/Effect"
import * as FileSystem from "effect/FileSystem"
import * as Function from "effect/Function"
import * as Layer from "effect/Layer"
import * as Option from "effect/Option"
import * as Error from "effect/PlatformError"
import * as Queue from "effect/Queue"
import * as Stream from "effect/Stream"

const handleBadArgument = (method: string) => (err: unknown) =>
  Error.badArgument({
    module: "FileSystem",
    method,
    description: (err as Error).message ?? String(err),
  })

const bigintToNumber = (value: bigint, field: string): number => {
  const number = Number(value)
  if (!Number.isSafeInteger(number)) {
    throw new RangeError(`${field} exceeds the safe integer range: ${value}`)
  }
  return number
}

const bigintToNumberOption = (value: bigint | undefined): Option.Option<number> =>
  Option.flatMap(Option.fromNullishOr(value), BI.toNumber)

// Node fills bigint stats from a BigInt64Array, so unsigned 64-bit values such
// as dev_t and ino_t at or above 2^63 are reported as negative.
const toUint64 = (value: bigint): bigint => BigInt.asUintN(64, value)

const toUint64Option = (value: bigint | undefined): Option.Option<bigint> =>
  Option.map(Option.fromNullishOr(value), toUint64)

// fs.write ignores bigint positions.
const positionToNumber = (position: bigint, method: string) =>
  Effect.try({
    try: () => bigintToNumber(position, "position"),
    catch: handleBadArgument(method),
  })

const access = ((): FileSystem.FileSystem["access"] => {
  const nodeAccess = Effect.effectify(
    NFS.access,
    handleErrnoException("FileSystem", "access"),
    handleBadArgument("access"),
  )
  return (path, options) => {
    let mode = NFS.constants.F_OK
    if (options?.readable) {
      mode |= NFS.constants.R_OK
    }
    if (options?.writable) {
      mode |= NFS.constants.W_OK
    }
    return nodeAccess(path, mode)
  }
})()

const copy = ((): FileSystem.FileSystem["copy"] => {
  const nodeCp = Effect.effectify(
    NFS.cp,
    handleErrnoException("FileSystem", "copy"),
    handleBadArgument("copy"),
  )
  return (fromPath, toPath, options) =>
    nodeCp(fromPath, toPath, {
      force: options?.overwrite ?? false,
      preserveTimestamps: options?.preserveTimestamps ?? false,
      verbatimSymlinks: true,
      recursive: true,
    })
})()

const copyFile = (() => {
  const nodeCopyFile = Effect.effectify(
    NFS.copyFile,
    handleErrnoException("FileSystem", "copyFile"),
    handleBadArgument("copyFile"),
  )
  return (fromPath: string, toPath: string) => nodeCopyFile(fromPath, toPath)
})()

const chmod = (() => {
  const nodeChmod = Effect.effectify(
    NFS.chmod,
    handleErrnoException("FileSystem", "chmod"),
    handleBadArgument("chmod"),
  )
  return (path: string, mode: number) => nodeChmod(path, mode)
})()

const chown = (() => {
  const nodeChown = Effect.effectify(
    NFS.chown,
    handleErrnoException("FileSystem", "chown"),
    handleBadArgument("chown"),
  )
  return (path: string, uid: number, gid: number) => nodeChown(path, uid, gid)
})()

const link = (() => {
  const nodeLink = Effect.effectify(
    NFS.link,
    handleErrnoException("FileSystem", "link"),
    handleBadArgument("link"),
  )
  return (existingPath: string, newPath: string) => nodeLink(existingPath, newPath)
})()

const makeDirectory = ((): FileSystem.FileSystem["makeDirectory"] => {
  const nodeMkdir = Effect.effectify(
    NFS.mkdir,
    handleErrnoException("FileSystem", "makeDirectory"),
    handleBadArgument("makeDirectory"),
  )
  return (path, options) =>
    nodeMkdir(path, {
      recursive: options?.recursive ?? false,
      mode: options?.mode,
    })
})()

const makeTempDirectoryFactory = (method: string): FileSystem.FileSystem["makeTempDirectory"] => {
  const nodeMkdtemp = Effect.effectify(
    NFS.mkdtemp,
    handleErrnoException("FileSystem", method),
    handleBadArgument(method),
  )
  return (options) =>
    Effect.suspend(() => {
      const prefix = options?.prefix ?? ""
      const directory =
        typeof options?.directory === "string" ? Path.join(options.directory, ".") : OS.tmpdir()

      return nodeMkdtemp(prefix ? Path.join(directory, prefix) : directory + "/")
    })
}
const makeTempDirectory = makeTempDirectoryFactory("makeTempDirectory")

const isEisdir = (error: Error.PlatformError) =>
  (error.reason.cause as NodeJS.ErrnoException | undefined)?.code === "ERR_FS_EISDIR"

const removeFactory = (method: string): FileSystem.FileSystem["remove"] => {
  const nodeRm = Effect.effectify(
    NFS.rm,
    handleErrnoException("FileSystem", method),
    handleBadArgument(method),
  )
  const nodeRmdir = Effect.effectify(
    NFS.rmdir,
    handleErrnoException("FileSystem", method),
    handleBadArgument(method),
  )
  return (path, options) => {
    const force = options?.force ?? false
    const effect = nodeRm(path, { recursive: options?.recursive ?? false, force })
    if (options?.recursive) return effect
    // `rm` rejects all directories; `rmdir` atomically removes only empty ones
    return Effect.catchIf(effect, isEisdir, () => {
      const rmdir = nodeRmdir(path)
      return force
        ? Effect.catchIf(
            rmdir,
            (error) => error.reason._tag === "NotFound",
            () => Effect.void,
          )
        : rmdir
    })
  }
}

const remove = removeFactory("remove")

const makeTempDirectoryScoped = ((): FileSystem.FileSystem["makeTempDirectoryScoped"] => {
  const makeDirectory = makeTempDirectoryFactory("makeTempDirectoryScoped")
  const removeDirectory = removeFactory("makeTempDirectoryScoped")
  return (options) =>
    Effect.acquireRelease(makeDirectory(options), (directory) =>
      Effect.orDie(removeDirectory(directory, { recursive: true, force: true })),
    )
})()

const openFlagBits = (flag: FileSystem.OpenFlag): number => {
  const { O_APPEND, O_CREAT, O_EXCL, O_RDONLY, O_RDWR, O_TRUNC, O_WRONLY } = NFS.constants
  switch (flag) {
    case "r":
      return O_RDONLY
    case "r+":
      return O_RDWR
    case "w":
      return O_TRUNC | O_CREAT | O_WRONLY
    case "wx":
      return O_TRUNC | O_CREAT | O_WRONLY | O_EXCL
    case "w+":
      return O_TRUNC | O_CREAT | O_RDWR
    case "wx+":
      return O_TRUNC | O_CREAT | O_RDWR | O_EXCL
    case "a":
      return O_APPEND | O_CREAT | O_WRONLY
    case "ax":
      return O_APPEND | O_CREAT | O_WRONLY | O_EXCL
    case "a+":
      return O_APPEND | O_CREAT | O_RDWR
    case "ax+":
      return O_APPEND | O_CREAT | O_RDWR | O_EXCL
  }
}

// Reject unsupported platforms: libuv silently ignores unknown flags on Windows.
const noFollowFlags = (method: string, flag: FileSystem.OpenFlag) =>
  Effect.suspend(() => {
    const { O_NOFOLLOW } = NFS.constants
    if (process.platform === "win32" || typeof O_NOFOLLOW !== "number" || O_NOFOLLOW === 0) {
      return Effect.fail(
        Error.badArgument({
          module: "FileSystem",
          method,
          description: "noFollow is not supported on this platform",
        }),
      )
    }
    return Effect.succeed(openFlagBits(flag) | O_NOFOLLOW)
  })

const openFactory = (method: string): FileSystem.FileSystem["open"] => {
  const nodeOpen = Effect.effectify(
    NFS.open,
    handleErrnoException("FileSystem", method),
    handleBadArgument(method),
  )
  const nodeClose = Effect.effectify(
    NFS.close,
    handleErrnoException("FileSystem", method),
    handleBadArgument(method),
  )

  return (path, options) =>
    Function.pipe(
      Effect.acquireRelease(
        options?.noFollow === true
          ? Effect.flatMap(noFollowFlags(method, options.flag ?? "r"), (flags) =>
              nodeOpen(path, flags, options.mode),
            )
          : nodeOpen(path, options?.flag ?? "r", options?.mode),
        (fd) => Effect.orDie(nodeClose(fd)),
      ),
      Effect.map((fd) => makeFile(fd, options?.flag?.startsWith("a") ?? false)),
    )
}
const open = openFactory("open")

const isEspipe = (error: Error.PlatformError) =>
  (error.reason.cause as NodeJS.ErrnoException | undefined)?.code === "ESPIPE"

const negativePosition = (method: string) =>
  Error.badArgument({
    module: "FileSystem",
    method,
    description: "Cannot read before the start of the file",
  })

const makeFile = (() => {
  const nodeReadFactory = (method: string) =>
    Effect.effectify(
      NFS.read,
      handleErrnoException("FileSystem", method),
      handleBadArgument(method),
    )
  const nodeRead = nodeReadFactory("read")
  const nodeReadAlloc = nodeReadFactory("readAlloc")
  const nodeStat = Effect.effectify(
    NFS.fstat,
    handleErrnoException("FileSystem", "stat"),
    handleBadArgument("stat"),
  )
  const nodeTruncate = Effect.effectify(
    NFS.ftruncate,
    handleErrnoException("FileSystem", "truncate"),
    handleBadArgument("truncate"),
  )

  const nodeSync = Effect.effectify(
    NFS.fsync,
    handleErrnoException("FileSystem", "sync"),
    handleBadArgument("sync"),
  )

  const nodeWriteFactory = (method: string) => {
    const write = Effect.effectify(
      NFS.write,
      handleErrnoException("FileSystem", method),
      handleBadArgument(method),
    )
    // Bun ignores `position` unless `offset` and `length` are given explicitly.
    return (fd: number, buffer: Uint8Array, position: number | undefined) =>
      write(fd, buffer, 0, buffer.length, position)
  }
  const nodeWrite = nodeWriteFactory("write")
  const nodeWriteAll = nodeWriteFactory("writeAll")

  class FileImpl implements FileSystem.File {
    readonly [FileSystem.FileTypeId]: typeof FileSystem.FileTypeId
    readonly fd: number
    private readonly append: boolean

    private position: bigint = BigInt(0)
    private sequential = false

    constructor(fd: number, append: boolean) {
      this[FileSystem.FileTypeId] = FileSystem.FileTypeId
      this.fd = fd
      this.append = append
    }

    get stat() {
      return Effect.flatMap(nodeStat(this.fd, { bigint: true }), makeFileInfo)
    }

    get sync() {
      return nodeSync(this.fd)
    }

    // Runs one read or write at the cursor, then advances it. If the descriptor
    // rejects positioned I/O with ESPIPE (pipes, sockets, terminals), retry
    // sequentially and stay sequential for this handle.
    private atCursor(
      f: (position: bigint | null) => Effect.Effect<number, Error.PlatformError>,
    ): Effect.Effect<number, Error.PlatformError> {
      return Effect.suspend(() => {
        if (this.sequential) {
          return f(null)
        }
        const position = this.position
        return Effect.catchIf(
          Effect.map(f(position), (bytes) => {
            this.position = position + BigInt(bytes)
            return bytes
          }),
          isEspipe,
          () => {
            this.sequential = true
            return f(null)
          },
        )
      })
    }

    private writeOnce(method: string, write: typeof nodeWrite, buffer: Uint8Array) {
      return this.append
        ? Effect.suspend(() => write(this.fd, buffer, undefined))
        : this.atCursor((position) =>
            position === null
              ? write(this.fd, buffer, undefined)
              : Effect.flatMap(positionToNumber(position, method), (position) =>
                  write(this.fd, buffer, position),
                ),
          )
    }

    seek(offset: bigint, from: FileSystem.SeekMode) {
      return Effect.suspend(() => {
        const position = from === "start" ? offset : this.position + offset
        if (position < BigInt(0)) {
          return Effect.fail(
            Error.badArgument({
              module: "FileSystem",
              method: "seek",
              description: "Cannot seek before the start of the file",
            }),
          )
        }
        this.position = position
        return Effect.succeed(position)
      })
    }

    read(buffer: Uint8Array, options?: FileSystem.File.ReadOptions) {
      return Effect.suspend(() => {
        const explicit = options?.position
        if (explicit === undefined) {
          return this.atCursor((position) => nodeRead(this.fd, { buffer, position }))
        }
        return explicit < BigInt(0)
          ? Effect.fail(negativePosition("read"))
          : nodeRead(this.fd, { buffer, position: explicit })
      })
    }

    readAlloc(size: number, options?: FileSystem.File.ReadOptions) {
      return Effect.suspend(() => {
        try {
          if (!Number.isInteger(size) || size < 0) {
            throw new RangeError("size must be a non-negative integer")
          }
          const explicit = options?.position
          if (explicit !== undefined && explicit < BigInt(0)) {
            return Effect.fail(negativePosition("readAlloc"))
          }
          const buffer = Buffer.allocUnsafeSlow(size)
          const read = (position: bigint | null) => nodeReadAlloc(this.fd, { buffer, position })
          return Effect.map(
            explicit === undefined ? this.atCursor(read) : read(explicit),
            (bytesRead): Option.Option<Buffer> => {
              if (bytesRead === 0) {
                return Option.none()
              }
              if (bytesRead === size) {
                return Option.some(buffer)
              }

              const dst = Buffer.allocUnsafeSlow(bytesRead)
              buffer.copy(dst, 0, 0, bytesRead)
              return Option.some(dst)
            },
          )
        } catch (cause) {
          return Effect.fail(handleBadArgument("readAlloc")(cause))
        }
      })
    }

    truncate(length?: number) {
      return Effect.map(nodeTruncate(this.fd, length || undefined), () => {
        if (!this.append) {
          const len = BigInt(length ?? 0)
          if (this.position > len) {
            this.position = len
          }
        }
      })
    }

    write(buffer: Uint8Array) {
      return this.writeOnce("write", nodeWrite, buffer)
    }

    private writeAllChunk(buffer: Uint8Array): Effect.Effect<void, Error.PlatformError> {
      // Recurse outside `writeOnce` so an ESPIPE retry only repeats the failed chunk.
      return Effect.flatMap(this.writeOnce("writeAll", nodeWriteAll, buffer), (bytesWritten) => {
        if (bytesWritten === 0) {
          return Effect.fail(
            Error.systemError({
              module: "FileSystem",
              method: "writeAll",
              _tag: "WriteZero",
              pathOrDescriptor: this.fd,
              description: "write returned 0 bytes written",
            }),
          )
        }
        return bytesWritten < buffer.length
          ? this.writeAllChunk(buffer.subarray(bytesWritten))
          : Effect.void
      })
    }

    writeAll(buffer: Uint8Array) {
      return buffer.length === 0 ? Effect.void : this.writeAllChunk(buffer)
    }
  }

  return (fd: number, append: boolean): FileSystem.File => new FileImpl(fd, append)
})()

const makeTempFileFactory = (method: string): FileSystem.FileSystem["makeTempFile"] => {
  const makeDirectory = makeTempDirectoryFactory(method)
  return Effect.fnUntraced(function* (options) {
    const directory = yield* makeDirectory(options)
    const random = Crypto.randomBytes(6).toString("hex")
    const name = Path.join(directory, options?.suffix ? `${random}${options.suffix}` : random)
    yield* writeFile(name, new Uint8Array(0))
    return name
  })
}
const makeTempFile = makeTempFileFactory("makeTempFile")

const makeTempFileScoped = ((): FileSystem.FileSystem["makeTempFileScoped"] => {
  const makeFile = makeTempFileFactory("makeTempFileScoped")
  const removeDirectory = removeFactory("makeTempFileScoped")
  return (options) =>
    Effect.acquireRelease(makeFile(options), (file) =>
      Effect.orDie(removeDirectory(Path.dirname(file), { recursive: true, force: true })),
    )
})()

const readDirectory: FileSystem.FileSystem["readDirectory"] = (path, options) =>
  Effect.tryPromise({
    try: () => NFS.promises.readdir(path, options),
    catch: (err) =>
      handleErrnoException("FileSystem", "readDirectory")(err as NodeJS.ErrnoException, [path]),
  })

const readDirectoryEntries = (path: string) =>
  Effect.tryPromise({
    try: () => NFS.promises.readdir(path, { withFileTypes: true }),
    catch: (err) =>
      handleErrnoException("FileSystem", "readDirectoryEntries")(err as NodeJS.ErrnoException, [
        path,
      ]),
  }).pipe(
    Effect.map((entries) =>
      entries.map((entry): FileSystem.DirectoryEntry => ({
        name: entry.name,
        type: fileType(entry),
      })),
    ),
  )

const readFile = (path: string) =>
  Effect.callback<Uint8Array, Error.PlatformError>((resume, signal) => {
    try {
      NFS.readFile(path, { signal }, (err, data) => {
        if (err) {
          resume(Effect.fail(handleErrnoException("FileSystem", "readFile")(err, [path])))
        } else {
          resume(Effect.succeed(data))
        }
      })
    } catch (err) {
      resume(Effect.fail(handleBadArgument("readFile")(err)))
    }
  })

const readLink = (() => {
  const nodeReadLink = Effect.effectify(
    NFS.readlink,
    handleErrnoException("FileSystem", "readLink"),
    handleBadArgument("readLink"),
  )
  return (path: string) => nodeReadLink(path)
})()

const realPath = (() => {
  const nodeRealPath = Effect.effectify(
    process.platform === "win32" ? NFS.realpath.native : NFS.realpath,
    handleErrnoException("FileSystem", "realPath"),
    handleBadArgument("realPath"),
  )
  return (path: string) => nodeRealPath(path)
})()

const rename = (() => {
  const nodeRename = Effect.effectify(
    NFS.rename,
    handleErrnoException("FileSystem", "rename"),
    handleBadArgument("rename"),
  )
  return (oldPath: string, newPath: string) => nodeRename(oldPath, newPath)
})()

const fileType = (stat: NFS.BigIntStats | NFS.Dirent): FileSystem.File.Type =>
  stat.isFile()
    ? "File"
    : stat.isDirectory()
      ? "Directory"
      : stat.isSymbolicLink()
        ? "SymbolicLink"
        : stat.isBlockDevice()
          ? "BlockDevice"
          : stat.isCharacterDevice()
            ? "CharacterDevice"
            : stat.isFIFO()
              ? "FIFO"
              : stat.isSocket()
                ? "Socket"
                : "Unknown"

const makeFileInfo = (
  stat: NFS.BigIntStats,
  method = "stat",
): Effect.Effect<FileSystem.File.Info, Error.PlatformError> =>
  Effect.try({
    try: (): FileSystem.File.Info => ({
      type: fileType(stat),
      mtime: Option.fromNullishOr(stat.mtime),
      atime: Option.fromNullishOr(stat.atime),
      birthtime: Option.fromNullishOr(stat.birthtime),
      dev: toUint64(stat.dev),
      rdev: toUint64Option(stat.rdev),
      ino: toUint64Option(stat.ino),
      mode: bigintToNumber(stat.mode, "mode"),
      nlink: toUint64Option(stat.nlink),
      uid: bigintToNumberOption(stat.uid),
      gid: bigintToNumberOption(stat.gid),
      size: ByteSize.bytes(stat.size),
      blksize:
        stat.blksize !== undefined ? Option.some(ByteSize.bytes(stat.blksize)) : Option.none(),
      blocks: Option.fromNullishOr(stat.blocks),
    }),
    catch: handleBadArgument(method),
  })
const statFactory = (method: string, nodeStatFn: typeof NFS.stat) => {
  const nodeStat = Effect.effectify(
    nodeStatFn,
    handleErrnoException("FileSystem", method),
    handleBadArgument(method),
  )
  return (path: string) =>
    Effect.flatMap(nodeStat(path, { bigint: true }), (stat) => makeFileInfo(stat, method))
}
const stat = statFactory("stat", NFS.stat)
const lstat = statFactory("lstat", NFS.lstat)

const symlink = (() => {
  const nodeSymlink = Effect.effectify(
    NFS.symlink,
    handleErrnoException("FileSystem", "symlink"),
    handleBadArgument("symlink"),
  )
  return (target: string, path: string) => nodeSymlink(target, path)
})()

const truncate = (() => {
  const nodeTruncate = Effect.effectify(
    NFS.truncate,
    handleErrnoException("FileSystem", "truncate"),
    handleBadArgument("truncate"),
  )
  return (path: string, length?: number) => nodeTruncate(path, length)
})()

const utimes = (() => {
  const nodeUtimes = Effect.effectify(
    NFS.utimes,
    handleErrnoException("FileSystem", "utime"),
    handleBadArgument("utime"),
  )
  return (path: string, atime: number | Date, mtime: number | Date) =>
    nodeUtimes(path, atime, mtime)
})()

const watchNode = (path: string, info: FileSystem.File.Info, options?: FileSystem.WatchOptions) =>
  Stream.callback<FileSystem.WatchEvent, Error.PlatformError>((queue) =>
    Effect.acquireRelease(
      Effect.sync(() => {
        const directory = info.type === "Directory" ? path : Path.dirname(path)
        const watcher = NFS.watch(
          path,
          {
            recursive: options?.recursive ?? false,
          },
          (event, path) => {
            if (!path) return
            switch (event) {
              case "rename": {
                Effect.runFork(
                  Effect.matchEffect(stat(Path.resolve(directory, path)), {
                    onSuccess: (_) => Queue.offer(queue, { _tag: "Create", path }),
                    onFailure: (_) => Queue.offer(queue, { _tag: "Remove", path }),
                  }),
                )
                return
              }
              case "change": {
                Queue.offerUnsafe(queue, { _tag: "Update", path })
                return
              }
            }
          },
        )
        watcher.on("error", (error) => {
          Queue.failCauseUnsafe(
            queue,
            Cause.fail(
              Error.systemError({
                module: "FileSystem",
                _tag: "Unknown",
                method: "watch",
                pathOrDescriptor: path,
                cause: error,
              }),
            ),
          )
        })
        watcher.on("close", () => {
          Queue.endUnsafe(queue)
        })
        return watcher
      }),
      (watcher) => Effect.sync(() => watcher.close()),
    ).pipe(Effect.tap(() => Effect.sync(() => options?.onReady?.()))),
  )

const watch = (
  backend: Option.Option<FileSystem.WatchBackend["Service"]>,
  path: string,
  options?: FileSystem.WatchOptions,
) =>
  Effect.all([stat(path), Effect.serviceOption(FileSystem.WatchBackend)]).pipe(
    Effect.map(([stat, callerBackend]) =>
      Option.orElse(callerBackend, () => backend).pipe(
        Option.flatMap((_) => _.register(path, stat, options)),
        Option.getOrElse(() => watchNode(path, stat, options)),
      ),
    ),
    Stream.unwrap,
  )

const writeFile: FileSystem.FileSystem["writeFile"] = (path, data, options) =>
  Effect.callback<void, Error.PlatformError>((resume, signal) => {
    try {
      NFS.writeFile(
        path,
        data,
        {
          signal,
          flag: options?.flag,
          mode: options?.mode,
        },
        (err) => {
          if (err) {
            resume(Effect.fail(handleErrnoException("FileSystem", "writeFile")(err, [path])))
          } else {
            resume(Effect.void)
          }
        },
      )
    } catch (err) {
      resume(Effect.fail(handleBadArgument("writeFile")(err)))
    }
  })

const makeFileSystem = Effect.map(Effect.serviceOption(FileSystem.WatchBackend), (backend) =>
  FileSystem.make({
    access,
    chmod,
    chown,
    copy,
    copyFile,
    link,
    lstat,
    makeDirectory,
    makeTempDirectory,
    makeTempDirectoryScoped,
    makeTempFile,
    makeTempFileScoped,
    open,
    readDirectory,
    readDirectoryEntries,
    readFile,
    readLink,
    realPath,
    remove,
    rename,
    stat,
    symlink,
    truncate,
    utimes,
    watch(path, options) {
      return watch(backend, path, options)
    },
    writeFile,
  }),
)

export const layer: Layer.Layer<FileSystem.FileSystem> = Layer.effect(FileSystem.FileSystem)(
  makeFileSystem,
)

export function handleErrnoException(module: Error.SystemError["module"], method: string) {
  return function (
    err: NodeJS.ErrnoException,
    [path]: [path: NFS.PathLike | number | string | ReadonlyArray<string>, ...args: Array<unknown>],
  ): Error.PlatformError {
    let reason: Error.SystemErrorTag = "Unknown"

    switch (err.code) {
      case "ENOENT":
        reason = "NotFound"
        break
      case "EACCES":
      case "EPERM":
        reason = "PermissionDenied"
        break
      case "EEXIST":
        reason = "AlreadyExists"
        break
      case "EISDIR":
      case "ENOTDIR":
      case "ELOOP":
        reason = "BadResource"
        break
      case "ENOTEMPTY":
        reason = "DirectoryNotEmpty"
        break
      case "EBUSY":
        reason = "Busy"
        break
    }

    return Error.systemError({
      _tag: reason,
      module,
      method,
      pathOrDescriptor: path as string | number,
      syscall: err.syscall,
      cause: err,
    })
  }
}
