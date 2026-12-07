import { Route, Start } from "effect-start"
import { BunBundle } from "effect-start/bun"
import { Tailwind } from "effect-start/tailwind"
import commandRoute from "./routes/command/route.tsx"
import layer from "./routes/layer.tsx"
import route from "./routes/route.tsx"

Start.serve(
  Start.pack(
    Route.layer({ "/": [...layer, ...route], "/command": commandRoute }),
    BunBundle.layer({
      entrypoints: [import.meta.resolve("./app.css"), "effect-start/datastar"],
    }),
    Tailwind.layer({
      sources: [import.meta.dirname],
      variables: {
        "--font-sans":
          '"Inter", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
        "--color-background": "var(--background)",
        "--color-foreground": "var(--foreground)",
        "--color-card": "var(--background)",
        "--color-card-foreground": "var(--foreground)",
        "--color-popover": "var(--background)",
        "--color-popover-foreground": "var(--foreground)",
        "--color-primary": "var(--primary)",
        "--color-primary-foreground": "var(--primary-foreground)",
        "--color-secondary": "var(--muted)",
        "--color-secondary-foreground": "var(--foreground)",
        "--color-muted": "var(--muted)",
        "--color-muted-foreground": "var(--muted-foreground)",
        "--color-accent": "var(--muted)",
        "--color-accent-foreground": "var(--foreground)",
        "--color-destructive": "#e5484d",
        "--color-border": "var(--border)",
        "--color-input": "var(--border)",
        "--color-ring": "var(--muted-foreground)",
      },
    }),
  ),
)
