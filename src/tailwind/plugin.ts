import * as TailwindBundlePlugin from "./TailwindBundlePlugin.ts"

// Export as default to be used in bunfig.toml.
// Append `?dir=` to the module identifier to scan a custom directory.
export default TailwindBundlePlugin.make({
  dir: URL.parse(import.meta.url)?.searchParams.get("dir") ?? undefined,
})
