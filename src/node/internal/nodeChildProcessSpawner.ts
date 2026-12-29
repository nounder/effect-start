import type * as NodeChildProcess from "node:child_process"
/** Ported from @effect/platform-node-shared@4.2.2. */
import type * as ChildProcess from "effect/process/ChildProcess"

export const buildSpawnOptions = (
  options: ChildProcess.CommandOptions,
  base: Pick<NodeChildProcess.SpawnOptions, "cwd" | "env" | "stdio">,
  platform: NodeJS.Platform,
): NodeChildProcess.SpawnOptions => {
  const detached = options.detached ?? platform !== "win32"
  return {
    ...base,
    detached,
    shell: options.shell,
    windowsHide: options.windowsHide ?? !detached,
  }
}
