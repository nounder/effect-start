import { Development, FileRouter, Start } from "effect-start"
import { BunBundle, BunServer } from "effect-start/bun"
import { Studio } from "effect-start/studio"
import { Tailwind } from "effect-start/tailwind"
import { FetchHttpClient } from "effect/http"

export default Start.pack(
  FetchHttpClient.layer,
  Studio.layer(),
  FileRouter.layer(),
  Development.layer(),
  BunBundle.layer({ entrypoints: ["effect-start/datastar"] }),
  Tailwind.layer({
    sources: [import.meta.dirname],
    variables: { "--animate-slide-in": "slideIn 0.2s ease-out" },
    keyframes: {
      slideIn: {
        from: { opacity: 0, transform: "translateY(10px)" },
        to: { opacity: 1, transform: "translateY(0)" },
      },
    },
  }),
  Start.layerDev(),
  BunServer.layer(),
)

Start.runMain(import.meta)
