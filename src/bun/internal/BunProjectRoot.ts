import * as NPath from "node:path"

export async function find(directory: string): Promise<string | undefined> {
  directory = NPath.resolve(directory)
  const root = NPath.parse(directory).root

  while (directory !== root) {
    if (await Bun.file(NPath.join(directory, "package.json")).exists()) {
      return directory
    }
    directory = NPath.dirname(directory)
  }
}
