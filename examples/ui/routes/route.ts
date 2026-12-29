import { h, type Html, Route } from "effect-start"
import * as Schema from "effect/Schema"
import * as UI from "../ui.ts"
import {
  Button,
  Command,
  CommandInput,
  CommandItem,
  CommandList,
  Dialog,
  DialogClose,
  DialogHeader,
  DialogTitle,
  Icon,
  Kbd,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "../ui.ts"

const avatarImage =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 80 80'%3E%3Crect width='80' height='80' fill='%23d4d4d8'/%3E%3Ccircle cx='40' cy='30' r='15' fill='%2371717a'/%3E%3Cellipse cx='40' cy='80' rx='30' ry='30' fill='%2371717a'/%3E%3C/svg%3E"

const createGallery = (
  page: number,
): ReadonlyArray<{
  id: string
  title: string
  group: string
  description: string
  primitive: string
  code: string
  preview: Html.Element
}> => [
  {
    id: "button",
    title: "Button",
    group: "Essentials",
    primitive: "button",
    description: "One button. Six variants. Ready for whatever comes next.",
    code: `Button({ children: "Continue" })
Button({ variant: "outline", children: "Outline" })
Button({ variant: "secondary", children: "Secondary" })
Button({ variant: "ghost", children: "Ghost" })
Button({ variant: "destructive", children: "Delete" })`,
    preview: h.div.class("flex max-w-lg flex-wrap items-center justify-center gap-3").children(
      UI.Button({
        children: ["Continue ", Icon({ name: "arrow" })],
      }),
      UI.Button({ variant: "outline", children: "Outline" }),
      UI.Button({ variant: "secondary", children: "Secondary" }),
      UI.Button({ variant: "ghost", children: "Ghost" }),
      UI.Button({ variant: "link", children: "Link" }),
      UI.Button({ variant: "destructive", children: "Delete" }),
      UI.Button({
        size: "icon",
        variant: "outline",
        "aria-label": "Add item",
        children: Icon({ name: "plus" }),
      }),
      UI.Button({ disabled: true, children: "Disabled" }),
    ),
  },
  {
    id: "badge",
    title: "Badge",
    group: "Essentials",
    primitive: "span",
    description: "A little context, right where you need it.",
    code: `Badge({ children: "Default" })
Badge({ variant: "secondary", children: "Secondary" })
Badge({ variant: "outline", children: "Outline" })
Badge({ variant: "destructive", children: "Destructive" })`,
    preview: h.div.class("flex flex-wrap items-center justify-center gap-3").children(
      UI.Badge({ children: "Default" }),
      UI.Badge({ variant: "secondary", children: "Secondary" }),
      UI.Badge({
        variant: "outline",
        children: [h.span.class("size-1.5 rounded-full bg-emerald-500"), " Published"],
      }),
      UI.Badge({ variant: "destructive", children: "Destructive" }),
    ),
  },
  {
    id: "card",
    title: "Card",
    group: "Essentials",
    primitive: "div",
    description: "A composable home for content, actions, and a little personality.",
    code: `Card({
  children: [
    CardHeader({
      children: [
        CardTitle({ children: "Create a project" }),
        CardDescription({ children: "Start something new." }),
      ],
    }),
    CardContent({ children: "Your content" }),
    CardFooter({ children: Button({ children: "Create project" }) }),
  ],
})`,
    preview: UI.Card({
      class: "bg-background w-full max-w-sm",
      children: [
        UI.CardHeader({
          children: [
            UI.CardTitle({ children: "Create a project" }),
            UI.CardDescription({ children: "Give your next idea a place to grow." }),
            UI.CardAction({ children: UI.Badge({ variant: "outline", children: "New" }) }),
          ],
        }),
        UI.CardContent({
          children: UI.Field({
            children: [
              UI.FieldLabel({ for: "project-name", children: "Name" }),
              UI.Input({ id: "project-name", placeholder: "My new project" }),
            ],
          }),
        }),
        UI.CardFooter({
          class: "justify-between",
          children: [
            UI.Button({ variant: "ghost", children: "Cancel" }),
            UI.Button({ "data-demo-toast": "Project created", children: "Create project" }),
          ],
        }),
      ],
    }),
  },
  {
    id: "avatar",
    title: "Avatar",
    group: "Essentials",
    primitive: "img + span",
    description: "Images, initials, and the people behind your product.",
    code: `Avatar({
  children: [AvatarImage({ src: "/avatar.svg", alt: "Alex" }), AvatarFallback({ children: "AL" })],
})
AvatarGroup({ children: "…" })`,
    preview: h.div.class("flex flex-wrap items-center gap-8").children(
      UI.Avatar({
        size: "lg",
        children: [
          UI.AvatarImage({ src: avatarImage, alt: "Alex's avatar" }),
          UI.AvatarFallback({ children: "AL" }),
          UI.AvatarBadge({ children: Icon({ name: "check", class: "size-2" }) }),
        ],
      }),
      UI.AvatarGroup({
        children: [
          UI.Avatar({ children: UI.AvatarFallback({ children: "AL" }) }),
          UI.Avatar({
            children: UI.AvatarFallback({ class: "bg-stone-200 text-stone-700", children: "JD" }),
          }),
          UI.Avatar({
            children: UI.AvatarFallback({ class: "bg-zinc-300 text-zinc-700", children: "SK" }),
          }),
          UI.AvatarGroupCount({ children: "+3" }),
        ],
      }),
    ),
  },
  {
    id: "kbd",
    title: "Keyboard",
    group: "Essentials",
    primitive: "kbd",
    description: "Make keyboard shortcuts easy to discover.",
    code: `KbdGroup({
  children: [Kbd({ children: "⌘" }), Kbd({ children: "K" })],
})`,
    preview: h.div.class("text-muted-foreground flex items-center gap-4 text-sm").children(
      "Open the component search",
      " ",
      UI.KbdGroup({
        children: [UI.Kbd({ children: "⌘" }), UI.Kbd({ children: "K" })],
      }),
    ),
  },
  {
    id: "button-group",
    title: "Button Group",
    group: "Essentials",
    primitive: "role=group",
    description: "Bring neighboring actions together.",
    code: `ButtonGroup({
  children: [
    Button({ variant: "outline", children: "Save" }),
    ButtonGroupSeparator({}),
    Button({ variant: "outline", children: "More" }),
  ],
})`,
    preview: h.div.class("flex flex-wrap gap-6").children(
      UI.ButtonGroup({
        children: [
          UI.Button({ variant: "outline", children: "Archive" }),
          UI.ButtonGroupSeparator({}),
          UI.Button({ variant: "outline", children: "Report" }),
        ],
      }),
      UI.ButtonGroup({
        children: [
          UI.ButtonGroupText({ children: "https://" }),
          UI.Input({ "aria-label": "Website domain", placeholder: "example.com", class: "w-36" }),
        ],
      }),
    ),
  },
  {
    id: "input",
    title: "Input",
    group: "Forms",
    primitive: "input",
    description: "A familiar text field with thoughtful focus and validation states.",
    code: `Label({ for: "email", children: "Email" })
Input({ id: "email", type: "email", placeholder: "you@example.com" })`,
    preview: h.div.class("grid w-full max-w-sm gap-3").children(
      UI.Label({ for: "email-demo", children: "Email address" }),
      UI.Input({ id: "email-demo", type: "email", placeholder: "you@example.com" }),
      UI.Input({
        disabled: true,
        placeholder: "A disabled input",
        "aria-label": "Disabled input example",
      }),
    ),
  },
  {
    id: "textarea",
    title: "Textarea",
    group: "Forms",
    primitive: "textarea",
    description: "Room for a longer thought. Resizable by the browser.",
    code: `Textarea({ placeholder: "Tell us a little about yourself.", rows: 3 })`,
    preview: h.div
      .class("grid w-full max-w-sm gap-3")
      .children(
        UI.Label({ for: "bio-demo", children: "Your bio" }),
        UI.Textarea({ id: "bio-demo", placeholder: "Tell us a little about yourself.", rows: 3 }),
      ),
  },
  {
    id: "label",
    title: "Label",
    group: "Forms",
    primitive: "label",
    description: "Connect every control to a clear, clickable label.",
    code: `Label({ for: "label-demo", children: "Display name" })
Input({ id: "label-demo", placeholder: "Alex Lee" })`,
    preview: h.div.class("grid w-full max-w-sm gap-3").children(
      UI.Label({
        for: "label-demo",
        children: ["Display name ", h.span.class("text-destructive").children("*")],
      }),
      UI.Input({ id: "label-demo", placeholder: "Alex Lee", required: true }),
    ),
  },
  {
    id: "field",
    title: "Field",
    group: "Forms",
    primitive: "fieldset + label",
    description: "Labels, hints, and validation messages that belong together.",
    code: `FieldSet({
  children: [
    FieldLegend({ children: "Profile" }),
    FieldGroup({
      children: Field({
        children: [
          FieldLabel({ for: "username", children: "Username" }),
          Input({ id: "username", required: true }),
          FieldDescription({ children: "Your public handle." }),
        ],
      }),
    }),
  ],
})`,
    preview: h.form
      .attrs({
        class: "bg-background w-full max-w-sm rounded-lg border p-5",
        "data-demo-form": true,
      })
      .children(
        UI.FieldSet({
          children: [
            UI.FieldLegend({ children: "Profile" }),
            UI.FieldGroup({
              children: [
                UI.Field({
                  children: [
                    UI.FieldLabel({ for: "username-demo", children: "Username" }),
                    UI.Input({
                      id: "username-demo",
                      placeholder: "alexlee",
                      required: true,
                      minlength: 3,
                    }),
                    UI.FieldDescription({
                      children: "At least 3 characters. This is your public handle.",
                    }),
                  ],
                }),
                UI.FieldSeparator({ children: "Preferences" }),
                UI.Field({
                  orientation: "horizontal",
                  children: [
                    UI.Checkbox({ id: "field-updates" }),
                    UI.FieldContent({
                      children: [
                        UI.FieldLabel({
                          for: "field-updates",
                          children: UI.FieldTitle({ children: "Product updates" }),
                        }),
                        UI.FieldDescription({ children: "News worth opening your inbox for." }),
                      ],
                    }),
                  ],
                }),
                UI.Field({
                  "data-invalid": true,
                  children: [
                    UI.FieldLabel({ for: "invalid-demo", children: "Example validation state" }),
                    UI.Input({
                      id: "invalid-demo",
                      value: "a",
                      "aria-invalid": "true",
                      "aria-describedby": "invalid-error",
                    }),
                    UI.FieldError({
                      id: "invalid-error",
                      children: "Please use at least 3 characters.",
                    }),
                  ],
                }),
                UI.Button({ type: "submit", children: "Save profile" }),
              ],
            }),
          ],
        }),
      ),
  },
  {
    id: "input-group",
    title: "Input Group",
    group: "Forms",
    primitive: "input + adornments",
    description: "Add context and useful actions, inside the field.",
    code: `InputGroup({
  children: [
    InputGroupAddon({ children: InputGroupText({ children: "https://" }) }),
    InputGroupInput({ placeholder: "example.com" }),
  ],
})`,
    preview: h.div.class("grid w-full max-w-sm gap-4").children(
      UI.InputGroup({
        children: [
          UI.InputGroupAddon({ children: Icon({ name: "search" }) }),
          UI.InputGroupInput({
            placeholder: "Search components…",
            "aria-label": "Search input example",
          }),
          UI.InputGroupAddon({
            align: "inline-end",
            children: UI.InputGroupText({ children: "⌘ K" }),
          }),
        ],
      }),
      UI.InputGroup({
        children: [
          UI.InputGroupTextarea({ placeholder: "Ask a question…", "aria-label": "Question" }),
          UI.InputGroupAddon({
            align: "block-end",
            children: [
              UI.InputGroupText({ children: "Plain text supported" }),
              UI.InputGroupButton({
                class: "ml-auto",
                variant: "default",
                size: "icon-xs",
                "aria-label": "Send question",
                "data-demo-toast": "Question sent",
                children: Icon({ name: "arrow" }),
              }),
            ],
          }),
        ],
      }),
    ),
  },
  {
    id: "checkbox",
    title: "Checkbox",
    group: "Forms",
    primitive: "input[type=checkbox]",
    description: "The browser handles the checked state, forms, and keyboard input.",
    code: `Checkbox({ id: "terms" })
Label({ for: "terms", children: "Accept terms and conditions" })`,
    preview: h.div
      .class("space-y-5")
      .children(
        h.div
          .class("flex items-center gap-3")
          .children(
            UI.Checkbox({ id: "terms-demo" }),
            UI.Label({ for: "terms-demo", children: "Accept terms and conditions" }),
          ),
        h.div
          .class("flex items-center gap-3")
          .children(
            UI.Checkbox({ id: "checked-demo", checked: true }),
            UI.Label({ for: "checked-demo", children: "Keep me signed in" }),
          ),
        h.div
          .class("flex items-center gap-3")
          .children(
            UI.Checkbox({ id: "disabled-check", disabled: true }),
            UI.Label({ for: "disabled-check", children: "Unavailable option" }),
          ),
      ),
  },
  {
    id: "switch",
    title: "Switch",
    group: "Forms",
    primitive: "input[type=checkbox]",
    description: "A small switch for an immediate preference.",
    code: `Switch({ id: "airplane" })
Label({ for: "airplane", children: "Airplane mode" })`,
    preview: h.div
      .class("w-full max-w-xs space-y-5")
      .children(
        h.div
          .class("flex items-center justify-between")
          .children(
            UI.Label({ for: "airplane-demo", children: "Airplane mode" }),
            UI.Switch({ id: "airplane-demo", role: "switch" }),
          ),
        h.div
          .class("flex items-center justify-between")
          .children(
            UI.Label({ for: "notifications-demo", children: "Notifications" }),
            UI.Switch({ id: "notifications-demo", role: "switch", checked: true }),
          ),
        h.div
          .class("flex items-center justify-between")
          .children(
            UI.Label({ for: "small-switch", children: "Compact switch" }),
            UI.Switch({ id: "small-switch", role: "switch", size: "sm" }),
          ),
      ),
  },
  {
    id: "radio-group",
    title: "Radio Group",
    group: "Forms",
    primitive: "input[type=radio]",
    description: "One choice at a time, with native arrow-key navigation.",
    code: `RadioGroup({
  name: "plan",
  "aria-label": "Plan",
  children: [
    RadioGroupItem({ name: "plan", value: "free", checked: true }),
    RadioGroupItem({ name: "plan", value: "pro" }),
  ],
})`,
    preview: UI.RadioGroup({
      name: "plan-demo",
      "aria-label": "Choose a plan",
      children: [
        h.div.class("flex items-center gap-3").children(
          UI.RadioGroupItem({ id: "plan-free", name: "plan-demo", value: "free", checked: true }),
          UI.Label({
            for: "plan-free",
            children: [
              "Free ",
              h.span.class("text-muted-foreground font-normal").children("— for side projects"),
            ],
          }),
        ),
        h.div.class("flex items-center gap-3").children(
          UI.RadioGroupItem({ id: "plan-pro", name: "plan-demo", value: "pro" }),
          UI.Label({
            for: "plan-pro",
            children: [
              "Pro ",
              h.span
                .class("text-muted-foreground font-normal")
                .children("— for your next big thing"),
            ],
          }),
        ),
        h.div.class("flex items-center gap-3").children(
          UI.RadioGroupItem({ id: "plan-team", name: "plan-demo", value: "team" }),
          UI.Label({
            for: "plan-team",
            children: [
              "Team ",
              h.span.class("text-muted-foreground font-normal").children("— better together"),
            ],
          }),
        ),
      ],
    }),
  },
  {
    id: "slider",
    title: "Slider",
    group: "Forms",
    primitive: "input[type=range]",
    description: "Drag, tap, or use the arrow keys to find the right value.",
    code: `Slider({ min: 0, max: 100, value: 65, "aria-label": "Volume" })
Slider({ orientation: "vertical", min: 0, max: 100, value: 50, "aria-label": "Level" })
Slider({
  list: "slider-stops",
  min: 0,
  max: 100,
  value: 40,
  "aria-label": "With markers",
})
Slider({
  orientation: "vertical",
  list: "slider-stops",
  min: 0,
  max: 100,
  value: 40,
  "aria-label": "Vertical with markers",
})
h.datalist
  .id("slider-stops")
  .children(
    h.option.attrs({ value: "0" }),
    h.option.attrs({ value: "25" }),
    h.option.attrs({ value: "50" }),
    h.option.attrs({ value: "75" }),
    h.option.attrs({ value: "100" }),
  )`,
    preview: h.div
      .class(
        "grid w-full max-w-2xl grid-cols-2 gap-y-8 sm:grid-cols-[minmax(0,1fr)_5rem_5rem] sm:pr-8",
      )
      .children(
        h.div.class("col-span-2 flex min-w-0 flex-col gap-8 sm:col-span-1 sm:mr-8").children(
          h.div.class("space-y-3").children(
            h.div.class("flex justify-between text-sm").children(
              UI.Label({ for: "volume-demo", children: "Volume" }),
              h.output
                .attrs({
                  for: "volume-demo",
                  id: "volume-output",
                  class: "text-muted-foreground font-mono",
                })
                .children("65%"),
            ),
            UI.Slider({
              id: "volume-demo",
              class: "h-4",
              min: 0,
              max: 100,
              value: 65,
              step: 1,
              "data-output": "volume-output",
            }),
          ),
          h.div.class("space-y-3").children(
            h.div.class("flex justify-between text-sm").children(
              UI.Label({ for: "markers-demo", children: "With markers" }),
              h.output
                .attrs({
                  for: "markers-demo",
                  id: "markers-output",
                  class: "text-muted-foreground font-mono",
                })
                .children("40%"),
            ),
            UI.Slider({
              id: "markers-demo",
              class: "h-4",
              list: "slider-stops",
              min: 0,
              max: 100,
              value: 40,
              step: 1,
              "data-output": "markers-output",
            }),
            h.datalist
              .attrs({
                id: "slider-stops",
                class: "text-muted-foreground flex justify-between text-xs",
              })
              .children(
                [0, 25, 50, 75, 100].map((value) =>
                  h.option.attrs({ value, label: `${value}%` }).children(value, "%"),
                ),
              ),
          ),
        ),
        h.div
          .class(
            "grid w-20 grid-cols-1 grid-rows-[auto_1fr_auto] justify-items-center gap-3 justify-self-end",
          )
          .children(
            UI.Label({ for: "vertical-demo", class: "h-5", children: "Vertical" }),
            UI.Slider({
              id: "vertical-demo",
              orientation: "vertical",
              min: 0,
              max: 100,
              value: 50,
              step: 1,
              "data-output": "vertical-output",
            }),
            h.output
              .attrs({
                for: "vertical-demo",
                id: "vertical-output",
                class: "text-muted-foreground font-mono text-sm",
              })
              .children("50%"),
          ),
        h.div
          .class(
            "grid w-20 grid-cols-1 grid-rows-[auto_1fr_auto] justify-items-center gap-3 justify-self-start",
          )
          .children(
            UI.Label({
              for: "vertical-markers-demo",
              class: "h-5 whitespace-nowrap",
              children: "With markers",
            }),
            h.div.class("relative flex").children(
              UI.Slider({
                id: "vertical-markers-demo",
                orientation: "vertical",
                list: "vertical-slider-stops",
                min: 0,
                max: 100,
                value: 40,
                step: 1,
                "data-output": "vertical-markers-output",
              }),
              h.datalist
                .attrs({
                  id: "vertical-slider-stops",
                  class:
                    "text-muted-foreground absolute left-full ml-3 flex h-40 flex-col justify-between text-xs",
                })
                .children(
                  [100, 75, 50, 25, 0].map((value) =>
                    h.option.attrs({ value, label: `${value}%` }).children(value, "%"),
                  ),
                ),
            ),
            h.output
              .attrs({
                for: "vertical-markers-demo",
                id: "vertical-markers-output",
                class: "text-muted-foreground font-mono text-sm",
              })
              .children("40%"),
          ),
      ),
  },
  {
    id: "native-select",
    title: "Native Select",
    group: "Forms",
    primitive: "select + option",
    description: "The platform's own picker, with a consistent coat of paint.",
    code: `NativeSelect({
  "aria-label": "Framework",
  children: [
    h.option.attrs({ value: "" }).children("Select a framework"),
    h.optgroup
      .attrs({ label: "Server" })
      .children(h.option.attrs({ value: "effect" }).children("effect-start")),
  ],
})`,
    preview: UI.NativeSelect({
      "aria-label": "Framework",
      children: [
        h.option.attrs({ value: "" }).children("Select a framework"),
        h.optgroup
          .attrs({ label: "Server first" })
          .children(
            h.option.attrs({ value: "effect" }).children("effect-start"),
            h.option.attrs({ value: "astro" }).children("Astro"),
          ),
        h.optgroup
          .attrs({ label: "Client first" })
          .children(
            h.option.attrs({ value: "react" }).children("React"),
            h.option.attrs({ value: "vue" }).children("Vue"),
          ),
      ],
    }),
  },
  {
    id: "combobox",
    title: "Combobox",
    group: "Forms",
    primitive: "input + datalist",
    description: "Suggestions when you want them. Free text when you need it.",
    code: `Combobox({
  listId: "frameworks",
  placeholder: "Choose a framework…",
  options: ["effect-start", "Astro", "Svelte", "React", "Vue"],
})`,
    preview: h.div.class("grid w-full max-w-sm gap-3").children(
      UI.Label({ for: "framework-demo", children: "Framework" }),
      UI.Combobox({
        id: "framework-demo",
        listId: "framework-options",
        placeholder: "Choose or type a framework…",
        options: ["effect-start", "Astro", "Svelte", "React", "Vue"],
      }),
      h.p
        .class("text-muted-foreground text-xs")
        .children("A native datalist. Your own answer is welcome, too."),
    ),
  },
  {
    id: "toggle",
    title: "Toggle",
    group: "Forms",
    primitive: "input[type=checkbox]",
    description: "A two-state control, with no state management to install.",
    code: `Toggle({ variant: "outline", "aria-label": "Bold", children: h.strong("B") })`,
    preview: h.div.class("flex gap-3").children(
      UI.Toggle({ variant: "outline", "aria-label": "Bold", children: h.strong("B") }),
      UI.Toggle({ variant: "outline", "aria-label": "Italic", children: h.em("I") }),
      UI.Toggle({
        variant: "outline",
        "aria-label": "Underline",
        checked: true,
        children: h.span.class("underline").children("U"),
      }),
    ),
  },
  {
    id: "toggle-group",
    title: "Toggle Group",
    group: "Forms",
    primitive: "radio or checkbox",
    description: "Group formatting options or make a single selection.",
    code: `ToggleGroup({
  variant: "outline",
  "aria-label": "Alignment",
  children: [
    ToggleGroupItem({
      type: "radio",
      name: "align",
      value: "left",
      checked: true,
      children: "Left",
    }),
    ToggleGroupItem({ type: "radio", name: "align", value: "center", children: "Center" }),
  ],
})`,
    preview: UI.ToggleGroup({
      variant: "outline",
      "aria-label": "Text alignment",
      children: [
        UI.ToggleGroupItem({
          variant: "outline",
          type: "radio",
          name: "alignment-demo",
          value: "left",
          checked: true,
          children: "Left",
        }),
        UI.ToggleGroupItem({
          variant: "outline",
          type: "radio",
          name: "alignment-demo",
          value: "center",
          children: "Center",
        }),
        UI.ToggleGroupItem({
          variant: "outline",
          type: "radio",
          name: "alignment-demo",
          value: "right",
          children: "Right",
        }),
      ],
    }),
  },
  {
    id: "command",
    title: "Command",
    group: "Overlays",
    primitive: "input + listbox",
    description: "Search 100 actions as you type. Keep your selection as results update.",
    code: `Command({
  id: "actions",
  children: [
    CommandInput({
      "aria-label": "Search actions",
      placeholder: "Search 100 actions…",
      "data-init": (e) => e.get("/command"),
      "data-on:input__throttle.200ms.trailing": (e) =>
        e.get(\`/command?q=\${encodeURIComponent(e.currentTarget.value)}\`),
    }),
    CommandList({ id: "command-demo-results", "aria-label": "Actions", class: "h-80" }),
  ],
})`,
    preview: UI.Command({
      id: "command-demo",
      class: "w-full max-w-sm border shadow-sm",
      children: [
        UI.CommandInput({
          "aria-label": "Search actions",
          placeholder: "Search 100 actions…",
          "data-init": (event) => event.get("/command"),
          "data-on:input__throttle.200ms.trailing": (event) =>
            event.get(`/command?q=${encodeURIComponent(event.currentTarget.value)}`),
        }),
        UI.CommandList({ id: "command-demo-results", "aria-label": "Actions", class: "h-80" }),
      ],
    }),
  },
  {
    id: "dialog",
    title: "Dialog",
    group: "Overlays",
    primitive: "dialog + commandfor",
    description: "A focused moment. Native focus trapping, Escape, and an inert background.",
    code: `DialogTrigger({ for: "edit-profile", variant: "outline", children: "Edit profile" })
Dialog({
  id: "edit-profile",
  children: [
    DialogHeader({
      children: [
        DialogTitle({ children: "Edit profile" }),
        DialogDescription({ children: "Make it yours." }),
      ],
    }),
    DialogClose({ for: "edit-profile" }),
  ],
})`,
    preview: [
      UI.DialogTrigger({ for: "profile-dialog", variant: "outline", children: "Edit profile" }),
      UI.Dialog({
        "aria-label": "Edit profile",
        id: "profile-dialog",
        children: [
          UI.DialogHeader({
            children: [
              UI.DialogTitle({ children: "Edit profile" }),
              UI.DialogDescription({
                children: "Make changes to your profile here. Click save when you're done.",
              }),
            ],
          }),
          h.form.attrs({ method: "dialog", class: "grid gap-5" }).children(
            UI.Field({
              children: [
                UI.FieldLabel({ for: "dialog-name", children: "Name" }),
                UI.Input({ id: "dialog-name", value: "Alex Lee", required: true }),
              ],
            }),
            UI.DialogFooter({ children: UI.Button({ type: "submit", children: "Save changes" }) }),
          ),
          UI.DialogClose({ for: "profile-dialog" }),
        ],
      }),
    ],
  },
  {
    id: "alert-dialog",
    title: "Alert Dialog",
    group: "Overlays",
    primitive: "dialog",
    description: "Pause for confirmation before an important action.",
    code: `DialogTrigger({ for: "confirm", variant: "outline", children: "Delete project" })
AlertDialog({
  id: "confirm",
  children: [
    AlertDialogHeader({
      children: [
        AlertDialogTitle({ children: "Are you sure?" }),
        AlertDialogDescription({ children: "This cannot be undone." }),
      ],
    }),
    AlertDialogFooter({ children: AlertDialogAction({ for: "confirm", children: "Confirm" }) }),
  ],
})`,
    preview: [
      UI.DialogTrigger({ for: "delete-dialog", variant: "outline", children: "Delete project" }),
      UI.AlertDialog({
        "aria-label": "Delete this project?",
        id: "delete-dialog",
        children: [
          UI.AlertDialogHeader({
            children: [
              UI.AlertDialogMedia({ children: Icon({ name: "folder", class: "size-8" }) }),
              UI.AlertDialogTitle({ children: "Delete this project?" }),
              UI.AlertDialogDescription({
                children:
                  "This is a demo. Confirming will close the dialog without deleting anything.",
              }),
            ],
          }),
          UI.AlertDialogFooter({
            children: [
              UI.AlertDialogAction({
                for: "delete-dialog",
                variant: "outline",
                children: "Cancel",
              }),
              UI.AlertDialogAction({
                for: "delete-dialog",
                variant: "destructive",
                children: "Delete project",
              }),
            ],
          }),
        ],
      }),
    ],
  },
  {
    id: "sheet",
    title: "Sheet",
    group: "Overlays",
    primitive: "dialog",
    description: "Extra context that slides in from the edge of the screen.",
    code: `DialogTrigger({ for: "settings", variant: "outline", children: "Settings" })
Sheet({
  id: "settings",
  side: "right",
  children: SheetHeader({ children: SheetTitle({ children: "Settings" }) }),
})`,
    preview: [
      UI.DialogTrigger({
        for: "settings-sheet",
        variant: "outline",
        children: [Icon({ name: "settings" }), " Open settings"],
      }),
      UI.Sheet({
        "aria-label": "Workspace settings",
        id: "settings-sheet",
        side: "right",
        children: [
          UI.SheetHeader({
            children: [
              UI.SheetTitle({ children: "Workspace settings" }),
              UI.SheetDescription({ children: "A little housekeeping for your workspace." }),
            ],
          }),
          h.div.class("px-4").children(
            UI.Field({
              children: [
                UI.FieldLabel({ for: "workspace-name", children: "Workspace name" }),
                UI.Input({ id: "workspace-name", value: "Acme Studio" }),
              ],
            }),
          ),
          UI.SheetFooter({
            children: UI.Button({
              commandfor: "settings-sheet",
              command: "close",
              children: "Save changes",
            }),
          }),
        ],
      }),
    ],
  },
  {
    id: "drawer",
    title: "Drawer",
    group: "Overlays",
    primitive: "dialog",
    description: "A bottom panel with plenty of room for the next step.",
    code: `DialogTrigger({ for: "goal", variant: "outline", children: "Set a goal" })
Drawer({
  id: "goal",
  children: [
    SheetHeader({ children: SheetTitle({ children: "Your daily goal" }) }),
    DialogClose({ for: "goal" }),
  ],
})`,
    preview: [
      UI.DialogTrigger({ for: "goal-drawer", variant: "outline", children: "Set a goal" }),
      UI.Drawer({
        "aria-label": "Your daily goal",
        id: "goal-drawer",
        class: "mx-auto",
        children: [
          h.div.class("mx-auto w-full max-w-sm").children(
            UI.SheetHeader({
              children: [
                UI.SheetTitle({ children: "Your daily goal" }),
                UI.SheetDescription({ children: "Make a little progress every day." }),
              ],
            }),
            h.div
              .class("px-4 py-8 text-center")
              .children(
                h.span.class("text-6xl font-semibold tracking-tighter").children("350"),
                h.p
                  .class("text-muted-foreground mt-2 text-xs tracking-widest uppercase")
                  .children("minutes of focus / week"),
              ),
            UI.SheetFooter({
              children: UI.Button({
                commandfor: "goal-drawer",
                command: "close",
                children: "Set goal",
              }),
            }),
          ),
          UI.DialogClose({ for: "goal-drawer" }),
        ],
      }),
    ],
  },
  {
    id: "popover",
    title: "Popover",
    group: "Overlays",
    primitive: "popover + CSS anchors",
    description: "A small surface, anchored to its trigger. Click outside to dismiss.",
    code: `PopoverTrigger({ for: "dimensions", variant: "outline", children: "Dimensions" })
Popover({
  id: "dimensions",
  children: h.div
    .class("flex flex-col gap-1 text-sm")
    .children(
      h.h3.class("font-medium").children("Dimensions"),
      h.p.class("text-muted-foreground").children("Set the size of your canvas."),
    ),
})`,
    preview: [
      UI.PopoverTrigger({
        for: "dimensions-popover",
        variant: "outline",
        children: "Set dimensions",
      }),
      UI.Popover({
        id: "dimensions-popover",
        children: [
          h.div
            .class("flex flex-col gap-1 text-sm")
            .children(
              h.h3.class("font-medium").children("Dimensions"),
              h.p.class("text-muted-foreground").children("Set the size of your canvas."),
            ),
          h.div
            .class("mt-4 grid grid-cols-[70px_1fr] items-center gap-3")
            .children(
              UI.Label({ for: "canvas-width", children: "Width" }),
              UI.Input({ id: "canvas-width", value: "100%" }),
              UI.Label({ for: "canvas-height", children: "Height" }),
              UI.Input({ id: "canvas-height", value: "240px" }),
            ),
        ],
      }),
    ],
  },
  {
    id: "dropdown-menu",
    title: "Dropdown Menu",
    group: "Overlays",
    primitive: "popover",
    description: "Actions, preferences, and nested menus. Arrow keys welcome.",
    code: `PopoverTrigger({ for: "account", variant: "outline", children: "My account" })
DropdownMenu({
  id: "account",
  children: [
    DropdownMenuLabel({ children: "My account" }),
    DropdownMenuItem({ children: "Profile" }),
    DropdownMenuSeparator({}),
    DropdownMenuCheckboxItem({ checked: true, children: "Show status" }),
  ],
})`,
    preview: [
      UI.PopoverTrigger({
        for: "account-menu",
        variant: "outline",
        "aria-haspopup": "menu",
        "aria-expanded": "false",
        children: ["My account", " ", Icon({ name: "chevron", class: "size-3 rotate-90" })],
      }),
      UI.DropdownMenu({
        id: "account-menu",
        class: "w-52",
        children: [
          UI.DropdownMenuLabel({ children: "My account" }),
          UI.DropdownMenuSeparator({}),
          UI.DropdownMenuGroup({
            children: [
              UI.DropdownMenuItem({
                "data-demo-toast": "Profile selected",
                children: ["Profile", UI.DropdownMenuShortcut({ children: "⇧⌘P" })],
              }),
              UI.DropdownMenuItem({
                "data-demo-toast": "Settings selected",
                children: ["Settings", UI.DropdownMenuShortcut({ children: "⌘S" })],
              }),
            ],
          }),
          UI.DropdownMenuSeparator({}),
          UI.DropdownMenuCheckboxItem({ checked: true, children: "Show status" }),
          UI.DropdownMenuRadioGroup({
            "aria-label": "Density",
            children: [
              UI.DropdownMenuRadioItem({ checked: true, children: "Comfortable" }),
              UI.DropdownMenuRadioItem({ children: "Compact" }),
            ],
          }),
          UI.DropdownMenuSub({
            children: [
              UI.DropdownMenuSubTrigger({ for: "invite-menu", children: "Invite people" }),
              UI.DropdownMenuSubContent({
                id: "invite-menu",
                for: "invite-menu",
                children: [
                  UI.DropdownMenuItem({
                    "data-demo-toast": "Invitation copied",
                    children: "Copy invite link",
                  }),
                  UI.DropdownMenuItem({
                    "data-demo-toast": "Email invitation selected",
                    children: "Email",
                  }),
                ],
              }),
            ],
          }),
          UI.DropdownMenuSeparator({}),
          UI.DropdownMenuItem({
            variant: "destructive",
            "data-demo-toast": "Signed out (demo)",
            children: "Sign out",
          }),
        ],
      }),
    ],
  },
  {
    id: "context-menu",
    title: "Context Menu",
    group: "Overlays",
    primitive: "popover + contextmenu",
    description: "Useful actions, right where you right-click.",
    code: `DropdownMenu({ id: "context-actions", children: DropdownMenuItem({ children: "Copy" }) })
ContextMenu({
  children: ContextMenuTrigger({ for: "context-actions", children: "Right-click here" }),
})`,
    preview: [
      UI.DropdownMenu({
        id: "context-actions",
        class: "w-44",
        children: [
          UI.DropdownMenuItem({
            "data-demo-toast": "Copied",
            children: ["Copy", UI.DropdownMenuShortcut({ children: "⌘C" })],
          }),
          UI.DropdownMenuItem({
            "data-demo-toast": "Pasted (demo)",
            children: ["Paste", UI.DropdownMenuShortcut({ children: "⌘V" })],
          }),
          UI.DropdownMenuSeparator({}),
          UI.DropdownMenuItem({ "data-demo-toast": "Inspect selected", children: "Inspect" }),
        ],
      }),
      UI.ContextMenu({
        children: UI.ContextMenuTrigger({
          for: "context-actions",
          tabindex: 0,
          "aria-label": "Right-click for actions",
          class:
            "bg-background text-muted-foreground flex h-36 w-full max-w-sm items-center justify-center rounded-md border border-dashed text-sm",
          children: "Right-click here",
        }),
      }),
    ],
  },
  {
    id: "hover-card",
    title: "Hover Card",
    group: "Overlays",
    primitive: "popover=manual",
    description: "A little more information, on hover or focus.",
    code: `Button({ id: "author", variant: "link", children: "@effect" })
HoverCard({ id: "author-card", for: "author", children: "Building better software." })`,
    preview: [
      UI.Button({ id: "author-hover", variant: "link", children: "@effect-start" }),
      UI.HoverCard({
        id: "author-card",
        for: "author-hover",
        children: h.div
          .class("flex gap-4")
          .children(
            UI.Avatar({ children: UI.AvatarFallback({ children: "es" }) }),
            h.div
              .class("space-y-1")
              .children(
                h.h4.class("text-sm font-semibold").children("effect-start"),
                h.p
                  .class("text-muted-foreground text-sm")
                  .children("A small start for ambitious ideas. Built with Effect and Bun."),
                h.p
                  .class("text-muted-foreground pt-2 text-xs")
                  .children("Open source. HTML first."),
              ),
          ),
      }),
    ],
  },
  {
    id: "tooltip",
    title: "Tooltip",
    group: "Overlays",
    primitive: "popover=manual",
    description: "Short, helpful hints on hover and keyboard focus.",
    code: `Button({ id: "download", variant: "outline", children: "Download" })
Tooltip({ id: "download-tip", for: "download", children: "Download the source" })`,
    preview: [
      UI.Button({
        id: "download-tooltip",
        variant: "outline",
        size: "icon",
        "aria-label": "Download source",
        children: Icon({ name: "download" }),
      }),
      UI.Tooltip({ id: "download-tip", for: "download-tooltip", children: "Download the source" }),
    ],
  },
  {
    id: "breadcrumb",
    title: "Breadcrumb",
    group: "Navigation",
    primitive: "nav + ol",
    description: "A clear path back to where you started.",
    code: `Breadcrumb({
  items: [
    { label: "Home", url: "/" },
    { label: "Components", current: true },
  ],
})`,
    preview: UI.Breadcrumb({
      items: [
        { label: "Home", url: "#top" },
        { label: "…" },
        { label: "Components", url: "#overview" },
        { label: "Breadcrumb", current: true },
      ],
    }),
  },
  {
    id: "pagination",
    title: "Pagination",
    group: "Navigation",
    primitive: "nav + a",
    description: "Keep large collections easy to explore.",
    code: `Pagination({
  items: [
    { label: "Previous", url: "?page=4" },
    { label: 1, url: "?page=1" },
    { label: "…" },
    { label: 4, url: "?page=4" },
    { label: 5, url: "?page=5", current: true },
    { label: 6, url: "?page=6" },
    { label: "…" },
    { label: 10, url: "?page=10" },
    { label: "Next", url: "?page=6" },
  ],
})`,
    preview: UI.Pagination({
      "aria-label": "Pagination example",
      onclick: (event) => event.preventDefault(),
      items: [
        { label: "Previous", url: `?page=${page - 1}#pagination`, disabled: page === 1 },
        ...Array.from({ length: 10 }, (_, index) => index + 1)
          .filter((number) => number === 1 || number === 10 || Math.abs(number - page) <= 1)
          .flatMap((number, index, pages) => [
            ...(index > 0 && number - pages[index - 1]! > 1 ? [{ label: "…" }] : []),
            { label: number, url: `?page=${number}#pagination`, current: number === page },
          ]),
        { label: "Next", url: `?page=${page + 1}#pagination`, disabled: page === 10 },
      ],
    }),
  },
  {
    id: "tabs",
    title: "Tabs",
    group: "Navigation",
    primitive: "input[type=radio]",
    description: "Related content, a single view at a time.",
    code: `Tabs({
  name: "settings",
  children: [
    TabsList({
      children: [
        TabsTrigger({ name: "settings", value: "account", checked: true, children: "Account" }),
        TabsTrigger({ name: "settings", value: "password", children: "Password" }),
      ],
    }),
    TabsContent({ name: "settings", value: "account", children: "Account settings" }),
    TabsContent({ name: "settings", value: "password", children: "Password settings" }),
  ],
})`,
    preview: UI.Tabs({
      name: "settings-demo",
      class: "w-full max-w-sm",
      children: [
        UI.TabsList({
          class: "w-full",
          children: [
            UI.TabsTrigger({
              name: "settings-demo",
              value: "account",
              checked: true,
              children: "Account",
            }),
            UI.TabsTrigger({ name: "settings-demo", value: "password", children: "Password" }),
          ],
        }),
        UI.TabsContent({
          name: "settings-demo",
          value: "account",
          children: UI.Card({
            class: "bg-background",
            children: [
              UI.CardHeader({
                children: [
                  UI.CardTitle({ children: "Account" }),
                  UI.CardDescription({ children: "Your public profile, all in one place." }),
                ],
              }),
              UI.CardContent({
                children: UI.Input({ placeholder: "Alex Lee", "aria-label": "Account name" }),
              }),
              UI.CardFooter({
                children: UI.Button({
                  "data-demo-toast": "Account saved",
                  children: "Save changes",
                }),
              }),
            ],
          }),
        }),
        UI.TabsContent({
          name: "settings-demo",
          value: "password",
          children: UI.Card({
            class: "bg-background",
            children: [
              UI.CardHeader({
                children: [
                  UI.CardTitle({ children: "Password" }),
                  UI.CardDescription({ children: "Choose something only you know." }),
                ],
              }),
              UI.CardContent({
                children: UI.Input({
                  type: "password",
                  placeholder: "New password",
                  "aria-label": "New password",
                }),
              }),
              UI.CardFooter({
                children: UI.Button({
                  "data-demo-toast": "Password updated (demo)",
                  children: "Update password",
                }),
              }),
            ],
          }),
        }),
      ],
    }),
  },
  {
    id: "menubar",
    title: "Menubar",
    group: "Navigation",
    primitive: "popover + role=menubar",
    description: "The familiar desktop menu, at home on the web.",
    code: `Menubar({
  children: MenubarMenu({
    children: [
      MenubarTrigger({ for: "file-menu", children: "File" }),
      DropdownMenu({ id: "file-menu", children: DropdownMenuItem({ children: "New file" }) }),
    ],
  }),
})`,
    preview: UI.Menubar({
      children: [
        UI.MenubarMenu({
          children: [
            UI.MenubarTrigger({
              for: "file-menu",
              style: "anchor-name: --file-menu",
              children: "File",
            }),
            UI.DropdownMenu({
              id: "file-menu",
              children: [
                UI.DropdownMenuItem({
                  "data-demo-toast": "New file created",
                  children: ["New file", UI.DropdownMenuShortcut({ children: "⌘N" })],
                }),
                UI.DropdownMenuItem({ "data-demo-toast": "Export selected", children: "Export…" }),
              ],
            }),
          ],
        }),
        UI.MenubarMenu({
          children: [
            UI.MenubarTrigger({
              for: "edit-menu",
              style: "anchor-name: --edit-menu",
              children: "Edit",
            }),
            UI.DropdownMenu({
              id: "edit-menu",
              children: [
                UI.DropdownMenuItem({ "data-demo-toast": "Undo selected", children: "Undo" }),
                UI.DropdownMenuItem({ "data-demo-toast": "Redo selected", children: "Redo" }),
              ],
            }),
          ],
        }),
        UI.MenubarMenu({
          children: [
            UI.MenubarTrigger({
              for: "view-menu",
              style: "anchor-name: --view-menu",
              children: "View",
            }),
            UI.DropdownMenu({
              id: "view-menu",
              children: UI.DropdownMenuCheckboxItem({ checked: true, children: "Show grid" }),
            }),
          ],
        }),
      ],
    }),
  },
  {
    id: "accordion",
    title: "Accordion",
    group: "Layout",
    primitive: "details + summary",
    description: "Progressive disclosure, powered by native details elements.",
    code: `Accordion({
  children: AccordionItem({
    name: "faq",
    children: [
      AccordionTrigger({ children: "Is it accessible?" }),
      AccordionContent({ children: "Native HTML handles keyboard interaction." }),
    ],
  }),
})`,
    preview: UI.Accordion({
      class: "bg-background w-full max-w-md rounded-lg px-4",
      children: [
        UI.AccordionItem({
          name: "faq-demo",
          children: [
            UI.AccordionTrigger({ children: "Is it accessible?" }),
            UI.AccordionContent({
              children:
                "Native HTML provides keyboard interaction and built-in semantics. Add clear labels to your controls.",
            }),
          ],
        }),
        UI.AccordionItem({
          name: "faq-demo",
          children: [
            UI.AccordionTrigger({ children: "Does it need a framework?" }),
            UI.AccordionContent({
              children:
                "No client framework. Render HTML with effect-start and let the browser handle the basics.",
            }),
          ],
        }),
        UI.AccordionItem({
          name: "faq-demo",
          children: [
            UI.AccordionTrigger({ children: "Can I make it my own?" }),
            UI.AccordionContent({
              children: "Absolutely. Pass Tailwind classes and adjust the CSS theme tokens.",
            }),
          ],
        }),
      ],
    }),
  },
  {
    id: "collapsible",
    title: "Collapsible",
    group: "Layout",
    primitive: "details + summary",
    description: "Show a little now. Reveal the rest when it's needed.",
    code: `h.details(
  h.summary.class("cursor-pointer").children("3 starred repositories"),
  h.div("effect-start, effect, bun"),
)`,
    preview: h.details
      .class("bg-background w-full max-w-sm rounded-lg border")
      .children(
        h.summary
          .class(
            "flex cursor-pointer list-none items-center justify-between p-4 text-sm font-medium [&::-webkit-details-marker]:hidden",
          )
          .children(
            "3 starred repositories",
            " ",
            Icon({ name: "chevron", class: "size-4 rotate-90" }),
          ),
        h.div
          .class("grid gap-2 border-t p-4")
          .children(
            h.code.class("rounded-md border p-2 text-xs").children("nounder/effect-start"),
            h.code.class("rounded-md border p-2 text-xs").children("Effect-TS/effect"),
            h.code.class("rounded-md border p-2 text-xs").children("oven-sh/bun"),
          ),
      ),
  },
  {
    id: "resizable",
    title: "Resizable",
    group: "Layout",
    primitive: "pointer + keyboard events",
    description: "Find the right balance. Drag the handle or use the arrow keys.",
    code: `ResizablePanelGroup({
  children: [
    ResizablePanel({ defaultSize: 40, minSize: 20, children: "Sidebar" }),
    ResizableHandle({ withHandle: true }),
    ResizablePanel({ defaultSize: 60, minSize: 20, children: "Content" }),
  ],
})`,
    preview: UI.ResizablePanelGroup({
      class: "bg-background h-44 w-full rounded-lg border",
      children: [
        UI.ResizablePanel({
          defaultSize: 40,
          minSize: 20,
          children: h.div
            .class("grid h-full place-items-center text-sm font-medium")
            .children("Sidebar"),
        }),
        UI.ResizableHandle({ withHandle: true, "aria-label": "Resize panels" }),
        UI.ResizablePanel({
          defaultSize: 60,
          minSize: 20,
          children: h.div
            .class("text-muted-foreground grid h-full place-items-center text-sm")
            .children("Main content"),
        }),
      ],
    }),
  },
  {
    id: "carousel",
    title: "Carousel",
    group: "Layout",
    primitive: "CSS scroll-snap",
    description: "Swipeable content with native scroll snapping and keyboard controls.",
    code: `Carousel({ items: [h.div("One"), h.div("Two")] })`,
    preview: UI.Carousel({
      class: "mx-10 w-full max-w-xs",
      "aria-label": "Carousel example",
      items: [1, 2, 3, 4, 5].map((n) =>
        h.div
          .class("bg-background grid h-40 place-items-center rounded-lg border")
          .children(
            h.span
              .class("text-4xl font-semibold tracking-tight")
              .children(n.toString().padStart(2, "0")),
          ),
      ),
    }),
  },
  {
    id: "item",
    title: "Item",
    group: "Data display",
    primitive: "div",
    description: "A flexible row for lists, files, and everything in between.",
    code: `ItemGroup({
  children: Item({
    variant: "outline",
    children: [
      ItemMedia({ variant: "icon", children: "…" }),
      ItemContent({
        children: [
          ItemTitle({ children: "Project proposal" }),
          ItemDescription({ children: "Updated just now" }),
        ],
      }),
      ItemActions({ children: Button({ variant: "ghost", children: "Open" }) }),
    ],
  }),
})`,
    preview: UI.ItemGroup({
      class: "bg-background w-full max-w-md rounded-lg border",
      children: [
        UI.Item({
          children: [
            UI.ItemHeader({
              children: [
                h.span.class("text-muted-foreground text-xs").children("RECENT FILES"),
                UI.Badge({ variant: "secondary", children: "2 files" }),
              ],
            }),
            UI.ItemMedia({ variant: "icon", children: Icon({ name: "folder" }) }),
            UI.ItemContent({
              children: [
                UI.ItemTitle({ children: "Project proposal" }),
                UI.ItemDescription({ children: "Updated just now · 24 KB" }),
              ],
            }),
            UI.ItemActions({
              children: UI.Button({
                variant: "ghost",
                size: "icon-sm",
                "aria-label": "Open proposal",
                "data-demo-toast": "Proposal selected",
                children: Icon({ name: "arrow" }),
              }),
            }),
            UI.ItemFooter({
              children: h.span
                .class("text-muted-foreground text-xs")
                .children("Shared with your team"),
            }),
          ],
        }),
        UI.ItemSeparator({}),
        UI.Item({
          children: [
            UI.ItemMedia({ variant: "icon", children: Icon({ name: "code" }) }),
            UI.ItemContent({
              children: [
                UI.ItemTitle({ children: "Design tokens" }),
                UI.ItemDescription({ children: "Updated 2 hours ago · 8 KB" }),
              ],
            }),
            UI.ItemActions({
              children: UI.Button({
                variant: "ghost",
                size: "icon-sm",
                "aria-label": "Open tokens",
                "data-demo-toast": "Design tokens selected",
                children: Icon({ name: "arrow" }),
              }),
            }),
          ],
        }),
      ],
    }),
  },
  {
    id: "table",
    title: "Table",
    group: "Data display",
    primitive: "table",
    description: "Readable data, with real table semantics.",
    code: `Table({
  children: [
    TableCaption({ children: "Recent invoices" }),
    TableHeader({
      children: TableRow({
        children: [TableHead({ children: "Invoice" }), TableHead({ children: "Amount" })],
      }),
    }),
    TableBody({
      children: TableRow({
        children: [TableCell({ children: "INV-001" }), TableCell({ children: "$250.00" })],
      }),
    }),
  ],
})`,
    preview: h.div.class("bg-background w-full rounded-lg border p-3").children(
      UI.Table({
        children: [
          UI.TableCaption({ children: "A list of your recent invoices." }),
          UI.TableHeader({
            children: UI.TableRow({
              children: [
                UI.TableHead({ scope: "col", children: "Invoice" }),
                UI.TableHead({ scope: "col", children: "Status" }),
                UI.TableHead({ scope: "col", class: "text-right", children: "Amount" }),
              ],
            }),
          }),
          UI.TableBody({
            children: [
              { id: "INV-001", status: "Paid", amount: "$250.00" },
              {
                id: "INV-002",
                status: "Pending",
                amount: "$150.00",
              },
              { id: "INV-003", status: "Paid", amount: "$350.00" },
            ].map((invoice) =>
              UI.TableRow({
                children: [
                  UI.TableCell({ class: "font-medium", children: invoice.id }),
                  UI.TableCell({
                    children: UI.Badge({
                      variant: invoice.status === "Paid" ? "secondary" : "outline",
                      children: invoice.status,
                    }),
                  }),
                  UI.TableCell({ class: "text-right font-mono text-xs", children: invoice.amount }),
                ],
              }),
            ),
          }),
          UI.TableFooter({
            children: UI.TableRow({
              children: [
                UI.TableCell({ colspan: 2, children: "Total" }),
                UI.TableCell({ class: "text-right font-mono text-xs", children: "$750.00" }),
              ],
            }),
          }),
        ],
      }),
    ),
  },
  {
    id: "empty",
    title: "Empty",
    group: "Data display",
    primitive: "div",
    description: "Make an empty state feel like a fresh start.",
    code: `Empty({
  children: [
    EmptyHeader({
      children: [
        EmptyMedia({ variant: "icon", children: "…" }),
        EmptyTitle({ children: "No projects yet" }),
        EmptyDescription({ children: "Your next idea starts here." }),
      ],
    }),
    EmptyContent({ children: Button({ children: "Create project" }) }),
  ],
})`,
    preview: UI.Empty({
      class: "bg-background w-full border",
      children: [
        UI.EmptyHeader({
          children: [
            UI.EmptyMedia({ variant: "icon", children: Icon({ name: "folder" }) }),
            UI.EmptyTitle({ children: "No projects yet" }),
            UI.EmptyDescription({
              children: "Your next idea starts here. Create a project to get going.",
            }),
          ],
        }),
        UI.EmptyContent({
          children: [
            UI.Button({
              "data-demo-toast": "Project created",
              children: [Icon({ name: "plus" }), " Create project"],
            }),
            h.a
              .attrs({ href: "#card", class: UI.buttonClassName({ variant: "link", size: "sm" }) })
              .children("Explore a card example ", Icon({ name: "arrow" })),
          ],
        }),
      ],
    }),
  },
  {
    id: "alert",
    title: "Alert",
    group: "Feedback",
    primitive: "role=alert",
    description: "The right message, with the right amount of emphasis.",
    code: `Alert({
  children: [
    AlertTitle({ children: "You're all set" }),
    AlertDescription({ children: "Your changes have been saved." }),
  ],
})`,
    preview: h.div.class("grid w-full max-w-md gap-4").children(
      UI.Alert({
        class: "bg-background",
        children: [
          Icon({ name: "check" }),
          UI.AlertTitle({ children: "You're all set" }),
          UI.AlertDescription({
            children: "Your changes have been saved. Time to build something.",
          }),
        ],
      }),
      UI.Alert({
        variant: "destructive",
        class: "bg-background",
        children: [
          Icon({ name: "info" }),
          UI.AlertTitle({ children: "Something needs your attention" }),
          UI.AlertDescription({ children: "Please check your email address and try again." }),
        ],
      }),
    ),
  },
  {
    id: "progress",
    title: "Progress",
    group: "Feedback",
    primitive: "role=progressbar",
    description: "Show how far you've come, and how much is left.",
    code: `Progress({ value: 65, "aria-label": "Upload progress" })`,
    preview: h.div
      .class("w-full max-w-sm space-y-3")
      .children(
        h.div
          .class("flex justify-between text-sm")
          .children(
            h.span("Uploading files"),
            h.span.class("text-muted-foreground font-mono text-xs").children("65%"),
          ),
        UI.Progress({ value: 65, "aria-label": "Upload progress" }),
        h.p.class("text-muted-foreground text-xs").children("13 of 20 files uploaded"),
      ),
  },
  {
    id: "spinner",
    title: "Spinner",
    group: "Feedback",
    primitive: "SVG + CSS animation",
    description: "A small sign that something good is on its way.",
    code: `Button({
  disabled: true,
  children: [Spinner({}), " Please wait"],
})`,
    preview: h.div.class("flex items-center gap-6").children(
      UI.Spinner({ class: "size-6", role: "status", "aria-label": "Loading" }),
      UI.Button({
        disabled: true,
        children: [UI.Spinner({}), " Please wait"],
      }),
    ),
  },
  {
    id: "toast",
    title: "Toast",
    group: "Feedback",
    primitive: "live region",
    description: "A lightweight notification that gets out of the way.",
    code: `Toast({ title: "Changes saved", description: "You're good to go.", variant: "success" })`,
    preview: [
      UI.Button({ variant: "outline", "data-show-toast": true, children: "Show toast" }),
      h.template.id("toast-template").children(
        UI.Toast({
          title: "Changes saved",
          description: "You're good to go. Keep making great things.",
          variant: "success",
        }),
      ),
    ],
  },
]

export default Route.get(
  Route.schemaSearchParams({ page: Schema.optional(Schema.FiniteFromString) }),
  Route.html(function* (ctx) {
    const gallery = createGallery(Math.max(1, Math.min(10, Math.trunc(ctx.searchParams.page ?? 1))))
    const groups = Array.from(new Set(gallery.map((component) => component.group)))
    return [
      h.a
        .attrs({
          href: "#overview",
          class:
            "focus:bg-primary focus:text-primary-foreground sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:rounded-md focus:px-4 focus:py-2",
        })
        .children("Skip to content"),
      h.div
        .attrs({
          id: "top",
          class: "mx-auto grid max-w-[1440px] lg:grid-cols-[200px_minmax(0,1fr)]",
        })
        .children(
          h.aside
            .attrs({
              class:
                "docs-sidebar sticky top-0 hidden h-dvh overflow-y-auto overscroll-contain border-r px-4 pt-6 pb-8 lg:block",
              "aria-label": "Documentation sidebar",
            })
            .children(
              h.a
                .attrs({
                  href: "#overview",
                  class: "mb-5 block px-2 text-lg font-semibold tracking-tight",
                })
                .children("effect/ui"),
              h.div.class("mb-6 flex items-center gap-2").children(
                Button({
                  variant: "outline",
                  class: "text-muted-foreground min-w-0 flex-1 justify-start",
                  commandfor: "component-search",
                  command: "show-modal",
                  "aria-label": "Search components",
                  children: [
                    Icon({ name: "search" }),
                    " Search",
                    Kbd({ class: "ml-auto", children: "⌘K" }),
                  ],
                }),
              ),
              h.div.class("mb-7").children(
                h.p.class("mb-2 px-2 text-xs font-semibold").children("Getting started"),
                h.a
                  .attrs({
                    href: "#overview",
                    class: "docs-link block rounded-md px-2 py-1.5 text-[13px]",
                  })
                  .children("Introduction"),
                h.a
                  .attrs({
                    href: "#installation",
                    class: "docs-link block rounded-md px-2 py-1.5 text-[13px]",
                  })
                  .children("Installation"),
              ),
              groups.map((group) =>
                h.div.class("mb-6").children(
                  h.p.class("mb-2 px-2 text-xs font-semibold").children(group),
                  gallery
                    .filter((component) => component.group === group)
                    .map((component) =>
                      h.a
                        .attrs({
                          href: `#${component.id}`,
                          "data-nav-link": component.id,
                          class:
                            "docs-link flex items-center justify-between rounded-md px-2 py-1.5 text-[13px]",
                        })
                        .children(component.title),
                    ),
                ),
              ),
            ),
          h.main
            .attrs({ id: "overview", class: "min-w-0 px-5 pt-6 pb-16 sm:px-8 lg:px-10 lg:pt-8" })
            .children(
              h.div.class("mb-6 flex items-center gap-2 lg:hidden").children(
                Button({
                  variant: "outline",
                  commandfor: "mobile-navigation",
                  command: "show-modal",
                  "aria-label": "Open navigation",
                  children: [Icon({ name: "menu" }), " Components"],
                }),
                Button({
                  variant: "outline",
                  size: "icon",
                  commandfor: "component-search",
                  command: "show-modal",
                  "aria-label": "Search components",
                  children: Icon({ name: "search" }),
                }),
              ),
              h.div.class("flex items-center justify-between gap-3").children(
                h.h1.class("text-3xl font-semibold tracking-tight").children("Components"),
                h.div.class("flex items-center gap-3").children(
                  Button({
                    variant: "outline",
                    size: "sm",
                    "data-test-all": true,
                    children: "Test all",
                  }),
                  h.a
                    .attrs({
                      href: "#test-results",
                      "data-test-all-link": true,
                      hidden: true,
                      "aria-live": "polite",
                      class: "text-xs underline",
                    })
                    .children("Results"),
                ),
              ),
              h.p
                .class("text-muted-foreground mt-3 text-sm leading-6")
                .children(
                  "Native HTML components styled with Tailwind. Browse the previews and copy the code.",
                ),
              h.div
                .attrs({ id: "test-results", "data-test-all-result": true, hidden: "until-found" })
                .children(
                  h.div
                    .class("component-test-result mt-3 rounded-md border px-3 py-2 text-xs")
                    .children(
                      h.p
                        .attrs({ "data-test-all-summary": true, class: "font-medium" })
                        .children("Test results"),
                      h.ul.attrs({ "data-test-all-list": true, class: "mt-2 space-y-1.5" }),
                    ),
                ),
              h.section
                .attrs({ id: "installation", class: "bg-muted/30 mt-8 rounded-lg border p-5" })
                .children(
                  h.div
                    .class("flex items-center justify-between")
                    .children(
                      h.h2.class("text-sm font-medium").children("Make it yours"),
                      h.span.class("text-muted-foreground font-mono text-[10px]").children("ui.ts"),
                    ),
                  h.p
                    .class("text-muted-foreground mt-2 text-[13px] leading-6")
                    .children(
                      "All components live in a single module. Call them as functions and compose them with server HTML builders and Tailwind classes. This example's CSS supplies the theme tokens and native overlay styles.",
                    ),
                  h.pre
                    .class(
                      "bg-background mt-4 overflow-x-auto rounded-md border px-4 py-3 text-xs leading-6",
                    )
                    .children(
                      h.code(`import { h } from "effect-start"
import { Button } from "./ui.ts"

h.div.class("flex gap-2").children(
  Button({ variant: "outline", children: "Continue" }),
)`),
                    ),
                ),
              h.div.class("mt-10 space-y-12").children(
                gallery.map((component) =>
                  h.section
                    .attrs({
                      id: component.id,
                      "data-doc-section": true,
                      "aria-labelledby": `${component.id}-heading`,
                    })
                    .children(
                      h.div.class("flex items-center justify-between gap-3").children(
                        h.h2
                          .attrs({
                            id: `${component.id}-heading`,
                            class: "flex items-center gap-3 text-xl font-semibold tracking-tight",
                          })
                          .children(
                            h.a
                              .attrs({ href: `#${component.id}`, class: "hover:underline" })
                              .children(component.title),
                          ),
                        h.div.class("flex items-center gap-3").children(
                          h.a
                            .attrs({
                              href: `#test-result-${component.id}`,
                              "data-test-link": true,
                              hidden: true,
                              "aria-live": "polite",
                              class: "text-xs underline",
                            })
                            .children("Results"),
                          Button({
                            variant: "outline",
                            size: "sm",
                            "data-test-individual": true,
                            "aria-label": `Test ${component.title}`,
                            children: "Test",
                          }),
                        ),
                      ),
                      h.p
                        .class("text-muted-foreground mt-2 text-sm leading-6")
                        .children(component.description),
                      h.details
                        .attrs({
                          id: `test-result-${component.id}`,
                          "data-test-result": true,
                          hidden: "until-found",
                          class: "component-test-result mt-3 rounded-md border px-3 py-2 text-xs",
                        })
                        .children(
                          h.summary
                            .attrs({ "aria-live": "polite", class: "cursor-pointer font-medium" })
                            .children("Test results"),
                          h.ul.class("mt-2 space-y-1.5 break-words"),
                        ),
                      Tabs({
                        name: `preview-${component.id}`,
                        class: "mt-4 gap-0",
                        children: [
                          h.div.class("mb-3 flex items-center justify-between gap-3").children(
                            TabsList({
                              variant: "line",
                              children: [
                                TabsTrigger({
                                  name: `preview-${component.id}`,
                                  value: "preview",
                                  checked: true,
                                  children: "Preview",
                                }),
                                TabsTrigger({
                                  name: `preview-${component.id}`,
                                  value: "code",
                                  children: [Icon({ name: "code", class: "size-3" }), " ", "Code"],
                                }),
                              ],
                            }),
                            h.code
                              .class("text-muted-foreground max-w-[50%] truncate text-[10px]")
                              .children(component.primitive),
                          ),
                          TabsContent({
                            name: `preview-${component.id}`,
                            value: "preview",
                            children: h.div
                              .class(
                                "preview-surface flex min-h-48 items-center justify-center rounded-lg border px-5 py-9 sm:px-8",
                              )
                              .children(component.preview),
                          }),
                          TabsContent({
                            name: `preview-${component.id}`,
                            value: "code",
                            children: h.div
                              .class("bg-muted/40 relative rounded-lg border")
                              .children(
                                Button({
                                  variant: "ghost",
                                  size: "icon-sm",
                                  class: "absolute top-3 right-3",
                                  "aria-label": `Copy ${component.title} code`,
                                  "data-copy-code": component.id,
                                  children: Icon({ name: "copy" }),
                                }),
                                h.pre
                                  .class("max-h-96 overflow-auto p-6 pr-12 text-xs leading-6")
                                  .children(
                                    h.code.id(`code-${component.id}`).children(component.code),
                                  ),
                              ),
                          }),
                        ],
                      }),
                    ),
                ),
              ),
            ),
        ),
      Dialog({
        "aria-label": "Search components",
        id: "component-search",
        class: "gap-0! overflow-hidden! p-0!",
        children: [
          DialogHeader({
            class: "sr-only",
            children: DialogTitle({ children: "Search components" }),
          }),
          Command({
            id: "component-search-command",
            class: "relative",
            children: [
              CommandInput({
                id: "component-search-input",
                autofocus: true,
                placeholder: "Find a component…",
                "aria-label": "Find a component",
                class: "pr-12",
              }),
              Kbd({ class: "absolute top-3 right-3", children: "esc" }),
              CommandList({
                id: "search-results",
                "aria-label": "Component results",
                children: [
                  gallery.map((component) =>
                    CommandItem({
                      id: `search-${component.id}`,
                      href: `#${component.id}`,
                      "data-search-result": true,
                      "data-search-text": `${component.title} ${component.group} ${component.primitive}`,
                      class: "justify-between",
                      children: [
                        h.span
                          .class("flex items-center gap-2")
                          .children(
                            Icon({ name: "code", class: "text-muted-foreground size-4" }),
                            component.title,
                          ),
                        h.span.class("text-muted-foreground text-[10px]").children(component.group),
                      ],
                    }),
                  ),
                  h.p
                    .attrs({
                      id: "component-search-empty",
                      hidden: true,
                      class: "text-muted-foreground p-6 text-center text-sm",
                    })
                    .children("No components found. Try another search."),
                ],
              }),
            ],
          }),
        ],
      }),
      h.dialog
        .attrs({
          id: "mobile-navigation",
          closedby: "any",
          class: "bg-background fixed inset-0 m-0 h-dvh max-h-none w-72 max-w-[90vw] border-r p-5",
        })
        .children(
          h.h2.class("mb-5 text-lg font-semibold").children("Components"),
          DialogClose({ for: "mobile-navigation" }),
          h.nav
            .attrs({
              class: "docs-sidebar h-[calc(100%-3rem)] overflow-auto overscroll-contain",
              "aria-label": "Mobile component navigation",
            })
            .children(
              groups.map((group) =>
                h.div.class("mb-5").children(
                  h.p.class("text-muted-foreground mb-2 text-xs font-medium").children(group),
                  gallery
                    .filter((component) => component.group === group)
                    .map((component) =>
                      h.a
                        .attrs({
                          href: `#${component.id}`,
                          "data-mobile-link": true,
                          class: "hover:bg-muted block rounded-md px-2 py-2 text-sm",
                        })
                        .children(component.title),
                    ),
                ),
              ),
            ),
        ),
      h.div.attrs({
        id: "demo-notifications",
        role: "status",
        "aria-live": "polite",
        "aria-atomic": "true",
        class: "pointer-events-none fixed right-5 bottom-5 z-[100] max-w-[calc(100vw-2.5rem)]",
      }),
      h.script(() => {
        const search = document.querySelector<HTMLDialogElement>("#component-search")!
        const searchInput = document.querySelector<HTMLInputElement>("#component-search-input")!
        const results = Array.from(
          document.querySelectorAll<HTMLAnchorElement>("[data-search-result]"),
        )
        const mobileNav = document.querySelector<HTMLDialogElement>("#mobile-navigation")!
        const notifications = document.querySelector<HTMLElement>("#demo-notifications")!
        let notificationTimer: ReturnType<typeof setTimeout>

        function notify(message: string) {
          clearTimeout(notificationTimer)
          notifications.textContent = message
          notifications.className =
            "fixed right-5 bottom-5 z-[100] max-w-[calc(100vw-2.5rem)] rounded-lg border bg-popover px-5 py-4 text-sm text-popover-foreground shadow-lg"
          notificationTimer = setTimeout(() => {
            notifications.textContent = ""
            notifications.className = "hidden"
          }, 3500)
        }

        document.addEventListener("click", async (event) => {
          const target =
            event.target instanceof Element ? event.target.closest<HTMLElement>("button, a") : null
          if (!target) return
          if (
            target.hasAttribute("commandfor") &&
            !("commandForElement" in HTMLButtonElement.prototype) &&
            !target.hasAttribute("onclick")
          ) {
            const dialog = document.getElementById(target.getAttribute("commandfor")!)
            if (dialog instanceof HTMLDialogElement) {
              if (target.getAttribute("command") === "close") dialog.close()
              else if (!dialog.open) dialog.showModal()
            }
          }
          if (target.hasAttribute("data-search-result")) search.close()
          if (target.hasAttribute("data-mobile-link")) mobileNav.close()
          if (target.dataset.copyCode) {
            try {
              await navigator.clipboard.writeText(
                document.getElementById(`code-${target.dataset.copyCode}`)!.textContent!,
              )
              notify("Code copied to clipboard")
            } catch {
              notify("Select the code and copy it with your keyboard.")
            }
          }
          if (target.dataset.demoToast) {
            notify(target.dataset.demoToast)
            target.closest<HTMLElement>("[popover]")?.hidePopover()
          }
          if (target.hasAttribute("data-show-toast")) {
            const template = document.querySelector<HTMLTemplateElement>("#toast-template")!
            const fragment = template.content.cloneNode(true) as DocumentFragment
            const script = fragment.querySelector("script")!
            const activeScript = document.createElement("script")
            activeScript.textContent = script.textContent
            script.replaceWith(activeScript)
            document.body.appendChild(fragment)
          }
        })

        document.addEventListener("keydown", (event) => {
          if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
            event.preventDefault()
            if (search.open) search.close()
            else search.showModal()
          }
        })

        searchInput.addEventListener("input", () => {
          const query = searchInput.value.toLowerCase().trim()
          let matches = 0
          for (const result of results) {
            result.hidden = !result.dataset.searchText!.toLowerCase().includes(query)
            if (!result.hidden) matches++
          }
          document.getElementById("component-search-empty")!.hidden = matches > 0
        })

        document.addEventListener("input", (event) => {
          if (event.target instanceof HTMLInputElement && event.target.dataset.output) {
            document.getElementById(event.target.dataset.output)!.textContent =
              `${event.target.value}%`
          }
        })

        document.querySelectorAll("[data-demo-form]").forEach((form) =>
          form.addEventListener("submit", (event) => {
            event.preventDefault()
            notify("Profile saved")
          }),
        )

        const observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (!entry.isIntersecting) continue
              document.querySelectorAll<HTMLElement>("[data-nav-link]").forEach((link) => {
                if (link.dataset.navLink === entry.target.id)
                  link.setAttribute("aria-current", "true")
                else link.removeAttribute("aria-current")
              })
            }
          },
          { rootMargin: "-15% 0px -60% 0px" },
        )
        document
          .querySelectorAll("[data-doc-section]")
          .forEach((section) => observer.observe(section))
      }),
      h.script(() => {
        type Check = { name: string; passed: boolean; detail?: string }
        type Result = {
          id: string
          checks: Array<Check>
          duration: number
        }
        type Context = {
          root: HTMLElement
          result: Result
          check: (name: string, passed: boolean, detail?: string) => void
        }

        function element<T extends Element = HTMLElement>(root: ParentNode, selector: string): T {
          const found = root.querySelector<T>(selector)
          if (!found) throw new Error(`Missing element: ${selector}`)
          return found
        }

        function visible(node: Element) {
          const rect = node.getBoundingClientRect()
          const style = getComputedStyle(node)
          return (
            rect.width > 0 &&
            rect.height > 0 &&
            style.visibility !== "hidden" &&
            style.display !== "none"
          )
        }

        function popoverOpen(node: Element) {
          return CSS.supports("selector(:popover-open)") && node.matches(":popover-open")
        }

        function focus(node: HTMLElement) {
          node.focus({ preventScroll: true })
          // Inactive windows update activeElement without emitting focus and blur events.
          if (!document.hasFocus()) node.dispatchEvent(new FocusEvent("focus"))
        }

        function blur(node: HTMLElement) {
          node.blur()
          if (!document.hasFocus()) node.dispatchEvent(new FocusEvent("blur"))
        }

        async function until(predicate: () => boolean, milliseconds = 2000) {
          const deadline = performance.now() + milliseconds
          while (!predicate() && performance.now() < deadline) {
            await new Promise<void>((resolve) => setTimeout(resolve, 16))
          }
          return predicate()
        }

        function afterLayout() {
          return new Promise<void>((resolve) => {
            const timeout = setTimeout(resolve, 50)
            requestAnimationFrame(() => {
              clearTimeout(timeout)
              resolve()
            })
          })
        }

        function key(node: Element, value: string) {
          node.dispatchEvent(
            new KeyboardEvent("keydown", { key: value, bubbles: true, cancelable: true }),
          )
        }

        function saveState(root: HTMLElement) {
          const nodes = [root, ...root.querySelectorAll<HTMLElement>("*")]
          const snapshots = nodes.map((node) => ({
            node,
            attributes: Array.from(
              node.attributes,
              (attribute) => [attribute.name, attribute.value] as const,
            ),
            value:
              node instanceof HTMLInputElement ||
              node instanceof HTMLTextAreaElement ||
              node instanceof HTMLSelectElement
                ? node.value
                : undefined,
            checked: node instanceof HTMLInputElement ? node.checked : undefined,
            text: node instanceof HTMLOutputElement ? node.textContent : undefined,
            scrollLeft: node.scrollLeft,
            scrollTop: node.scrollTop,
          }))
          return () => {
            for (const snapshot of snapshots) {
              for (const attribute of Array.from(snapshot.node.attributes)) {
                if (!snapshot.attributes.some((original) => original[0] === attribute.name)) {
                  snapshot.node.removeAttribute(attribute.name)
                }
              }
              for (const attribute of snapshot.attributes) {
                if (snapshot.node.getAttribute(attribute[0]) !== attribute[1]) {
                  snapshot.node.setAttribute(attribute[0], attribute[1])
                }
              }
              if (snapshot.node instanceof HTMLInputElement)
                snapshot.node.checked = snapshot.checked!
              if (
                snapshot.node instanceof HTMLInputElement ||
                snapshot.node instanceof HTMLTextAreaElement ||
                snapshot.node instanceof HTMLSelectElement
              )
                snapshot.node.value = snapshot.value!
              if (snapshot.node instanceof HTMLOutputElement)
                snapshot.node.textContent = snapshot.text!
              if (snapshot.node instanceof HTMLElement) {
                snapshot.node.scrollTo({
                  left: snapshot.scrollLeft,
                  top: snapshot.scrollTop,
                  behavior: "instant",
                })
              }
            }
          }
        }

        function resetFixture(root: HTMLElement) {
          for (const input of root.querySelectorAll<HTMLInputElement>("input")) {
            input.value = input.defaultValue
            input.checked = input.defaultChecked
            input.dispatchEvent(new Event("change", { bubbles: true }))
            input.dispatchEvent(new Event("input", { bubbles: true }))
          }
          for (const textarea of root.querySelectorAll<HTMLTextAreaElement>("textarea"))
            textarea.value = textarea.defaultValue
          for (const select of root.querySelectorAll<HTMLSelectElement>("select")) {
            select.selectedIndex = Math.max(
              0,
              Array.from(select.options).findIndex((option) => option.defaultSelected),
            )
          }
          for (const details of root.querySelectorAll<HTMLDetailsElement>("details"))
            details.open = false
          for (const scroll of root.querySelectorAll<HTMLElement>(
            "[data-slot=Carousel_contentTrack]",
          )) {
            scroll.scrollTo({ top: 0, left: 0, behavior: "instant" })
          }
        }

        function controls(context: Context) {
          const root = context.root
          for (const input of root.querySelectorAll<HTMLInputElement>(
            "input:not([data-tabs-name]):not([data-slot=Command_input])",
          )) {
            if (!visible(input) && !input.closest("label")) continue
            if (input.disabled) {
              const checked = input.checked
              input.click()
              context.check("Disabled control ignores activation", input.checked === checked)
              continue
            }
            if (input.type === "checkbox" || input.type === "radio") {
              const before = input.checked
              input.click()
              context.check(
                `${input.getAttribute("aria-label") ?? input.id ?? input.type} changes selection`,
                input.type === "checkbox" ? input.checked !== before : input.checked,
              )
              if (input.type === "checkbox" && before)
                context.check("Checked checkbox toggles off", !input.checked)
              if (input.type === "radio" && input.name) {
                context.check(
                  "Radio group has exactly one selection",
                  Array.from(root.querySelectorAll<HTMLInputElement>("input")).filter(
                    (other) => other.type === "radio" && other.name === input.name && other.checked,
                  ).length === 1,
                )
              }
            } else {
              input.focus({ preventScroll: true })
              context.check("Enabled input receives focus", document.activeElement === input)
              const next =
                input.type === "range"
                  ? "72"
                  : input.type === "email"
                    ? "test@example.com"
                    : "Browser test"
              input.value = next
              input.dispatchEvent(new Event("input", { bubbles: true }))
              input.dispatchEvent(new Event("change", { bubbles: true }))
              context.check("Input retains edited value", input.value === next)
              if (input.dataset.output) {
                context.check(
                  "Range output follows value",
                  document.getElementById(input.dataset.output)?.textContent === `${next}%`,
                )
              }
              if (input.list)
                context.check("Combobox has suggestions", input.list.options.length > 0)
            }
          }
          for (const textarea of root.querySelectorAll<HTMLTextAreaElement>("textarea")) {
            if (!visible(textarea) || textarea.disabled) continue
            textarea.focus({ preventScroll: true })
            textarea.value = "Browser test\nSecond line"
            textarea.dispatchEvent(new Event("input", { bubbles: true }))
            context.check(
              "Textarea accepts multiple lines and focus",
              textarea.value.includes("\n") && document.activeElement === textarea,
            )
          }
          for (const select of root.querySelectorAll<HTMLSelectElement>("select")) {
            const option = Array.from(select.options).find(
              (option) => option.value && !option.disabled,
            )
            if (!option) throw new Error("Select has no selectable options")
            select.value = option.value
            select.dispatchEvent(new Event("change", { bubbles: true }))
            context.check("Select changes option", select.selectedOptions[0] === option)
          }
          for (const button of root.querySelectorAll<HTMLButtonElement>(
            "button[data-demo-toast]:not([data-slot=Command_item])",
          )) {
            if (!visible(button)) continue
            button.click()
            context.check(
              "Demo action produces its notification",
              document.getElementById("demo-notifications")?.textContent ===
                button.dataset.demoToast,
            )
          }
        }

        function tabs(context: Context, root: HTMLElement) {
          const triggers = Array.from(
            root.querySelectorAll<HTMLInputElement>("input[data-tabs-name]"),
          ).filter((trigger) => trigger.closest("[data-slot=Tabs]") === root)
          context.check("Tabs have at least two choices", triggers.length >= 2)
          for (const trigger of triggers) {
            trigger.click()
            const panels = Array.from(
              root.querySelectorAll<HTMLElement>("[data-slot=Tabs_content]"),
            ).filter((panel) => panel.dataset.tabsName === trigger.dataset.tabsName)
            context.check(
              `Only ${trigger.value} panel is visible`,
              panels.length > 0 &&
                panels.every(
                  (panel) => panel.hidden === (panel.dataset.tabsValue !== trigger.value),
                ),
            )
          }
        }

        function modal(context: Context) {
          const dialog = element<HTMLDialogElement>(context.root, "dialog")
          const trigger = element<HTMLButtonElement>(context.root, "button[command=show-modal]")
          trigger.focus({ preventScroll: true })
          const scroll = window.scrollY
          trigger.click()
          context.check("Trigger opens a native modal", dialog.open && dialog.matches(":modal"))
          if (!dialog.open) return
          const rect = dialog.getBoundingClientRect()
          context.check(
            "Overlay is fixed to the viewport",
            getComputedStyle(dialog).position === "fixed",
          )
          context.check(
            "Overlay is visible inside the viewport",
            rect.top >= -1 &&
              rect.left >= -1 &&
              rect.bottom <= innerHeight + 1 &&
              rect.right <= innerWidth + 1,
          )
          context.check("Opening preserves page scroll", Math.abs(window.scrollY - scroll) <= 1)
          context.check(
            "Background scrolling is locked",
            getComputedStyle(document.documentElement).overflowY === "hidden",
          )
          context.check("Focus moves into the modal", dialog.contains(document.activeElement))
          element<HTMLButtonElement>(document, "[data-test-all]").focus({ preventScroll: true })
          context.check("Background cannot take focus", dialog.contains(document.activeElement))
          const close = element<HTMLButtonElement>(
            dialog,
            context.result.id === "alert-dialog"
              ? "button[command=close]"
              : "[data-slot=Dialog_close]",
          )
          context.check("Close control has a visible click target", visible(close))
          context.check(
            "Close control has an accessible label",
            !!(close.getAttribute("aria-label") || close.textContent?.trim()),
          )
          close.click()
          context.check("Close control dismisses the modal", !dialog.open)
          context.check("Closing preserves page scroll", Math.abs(window.scrollY - scroll) <= 1)
          context.check("Focus returns to the trigger", document.activeElement === trigger)
          if (context.result.id === "dialog") {
            trigger.click()
            const form = element<HTMLFormElement>(dialog, "form")
            form.requestSubmit()
            context.check("Dialog form submission dismisses it", !dialog.open)
            trigger.click()
            dialog.dispatchEvent(new MouseEvent("click", { bubbles: true }))
            context.check("Backdrop click dismisses the dialog", !dialog.open)
          }
        }

        function popoverGeometry(context: Context, popover: HTMLElement, trigger: HTMLElement) {
          context.check(
            "Popover uses viewport positioning",
            getComputedStyle(popover).position === "fixed",
          )
          const bounds = popover.getBoundingClientRect()
          context.check(
            "Popover is inside viewport",
            bounds.left >= -1 &&
              bounds.top >= -1 &&
              bounds.right <= innerWidth + 1 &&
              bounds.bottom <= innerHeight + 1,
          )
          const anchor = trigger.getBoundingClientRect()
          const gap = Math.min(
            Math.abs(bounds.top - anchor.bottom),
            Math.abs(bounds.bottom - anchor.top),
            Math.abs(bounds.left - anchor.right),
            Math.abs(bounds.right - anchor.left),
          )
          context.check(
            "Popover stays near its trigger",
            gap <= 32,
            `Nearest edge gap: ${gap.toFixed(1)}px`,
          )
        }

        async function popovers(context: Context) {
          for (const trigger of context.root.querySelectorAll<HTMLButtonElement>(
            "button[popovertarget]",
          )) {
            if (!visible(trigger)) continue
            const popover = element<HTMLElement>(
              document,
              `#${CSS.escape(trigger.getAttribute("popovertarget")!)}`,
            )
            trigger.click()
            const opened = await until(() => popoverOpen(popover))
            context.check("Trigger opens its popover", opened)
            if (!opened) continue
            popoverGeometry(context, popover, trigger)
            const items = popover.querySelectorAll<HTMLButtonElement>(
              "[data-slot=DropdownMenu_item],[data-slot=DropdownMenu_checkboxItem],[data-slot=DropdownMenu_radioItem]",
            )
            const directItems = Array.from(items).filter(
              (item) => item.closest("[role=menu]") === popover,
            )
            if (directItems.length > 1) {
              directItems[0]!.focus({ preventScroll: true })
              key(popover, "ArrowDown")
              context.check(
                "Menu ArrowDown advances focus",
                document.activeElement === directItems[1],
              )
              key(popover, "Home")
              context.check(
                "Menu Home selects first item",
                document.activeElement === directItems[0],
              )
              key(popover, "End")
              context.check(
                "Menu End selects last item",
                document.activeElement === directItems[directItems.length - 1],
              )
            }
            for (const checkbox of popover.querySelectorAll<HTMLButtonElement>(
              "[data-slot=DropdownMenu_checkboxItem]",
            )) {
              const checked = checkbox.getAttribute("aria-checked")
              checkbox.click()
              context.check(
                "Menu checkbox updates accessible state",
                checkbox.getAttribute("aria-checked") !== checked,
              )
              context.check(
                "Menu checkbox updates visual state",
                checkbox.dataset.state ===
                  (checkbox.getAttribute("aria-checked") === "true" ? "checked" : "unchecked"),
              )
            }
            const radios = Array.from(
              popover.querySelectorAll<HTMLButtonElement>("[data-slot=DropdownMenu_radioItem]"),
            )
            if (radios.length > 1) {
              radios[1]!.click()
              context.check(
                "Menu radio selection is exclusive",
                radios[1]!.getAttribute("aria-checked") === "true" &&
                  radios.filter((radio) => radio.getAttribute("aria-checked") === "true").length ===
                    1,
              )
            }
            for (const subTrigger of popover.querySelectorAll<HTMLButtonElement>(
              "[data-slot=DropdownMenu_subTrigger]",
            )) {
              const sub = element<HTMLElement>(
                document,
                `#${CSS.escape(subTrigger.getAttribute("popovertarget")!)}`,
              )
              subTrigger.click()
              context.check("Submenu opens on click", await until(() => popoverOpen(sub)))
              if (popoverOpen(sub)) popoverGeometry(context, sub, subTrigger)
              if (popoverOpen(sub)) sub.hidePopover()
              subTrigger.dispatchEvent(new MouseEvent("mouseenter"))
              context.check("Submenu opens on hover", await until(() => popoverOpen(sub)))
              subTrigger.parentElement!.dispatchEvent(
                new MouseEvent("mouseleave", { relatedTarget: popover }),
              )
              context.check("Submenu closes when pointer leaves", !popoverOpen(sub))
              subTrigger.focus({ preventScroll: true })
              key(subTrigger, "ArrowRight")
              context.check(
                "ArrowRight opens and focuses submenu",
                popoverOpen(sub) && sub.contains(document.activeElement),
              )
              key(sub, "End")
              const subItems = sub.querySelectorAll<HTMLButtonElement>("[role=menuitem]")
              context.check(
                "Submenu keyboard navigation stays inside submenu",
                document.activeElement === subItems[subItems.length - 1],
              )
              key(sub, "ArrowLeft")
              context.check(
                "ArrowLeft closes submenu and returns focus",
                !popoverOpen(sub) && document.activeElement === subTrigger,
              )
              key(subTrigger, "ArrowRight")
              subItems[0]!.click()
              context.check(
                "Submenu action closes both menus",
                !popoverOpen(sub) && !popoverOpen(popover),
              )
              trigger.click()
              await until(() => popoverOpen(popover))
            }
            if (popoverOpen(popover)) popover.hidePopover()
            context.check("Popover closes", !popoverOpen(popover))
          }
        }

        const scenarios: Record<string, (context: Context) => void | Promise<void>> = {
          command: async (context) => {
            const input = element<HTMLInputElement>(context.root, "[data-slot=Command_input]")
            const originalQuery = input.value
            const originalActive = input.getAttribute("aria-activedescendant")
            const search = async (query: string) => {
              input.value = query
              input.dispatchEvent(new Event("input", { bubbles: true }))
              const updated = await until(
                () =>
                  context.root.querySelector<HTMLElement>("[data-slot=Command_list]")?.dataset
                    .query === query,
              )
              context.check(`Server returned results for ${JSON.stringify(query)}`, updated)
            }
            try {
              await search("")
              context.check(
                "Initially renders 100 actions",
                context.root.querySelectorAll("[data-slot=Command_item]").length === 100,
              )
              element<HTMLElement>(context.root, "#command-demo-projects-open").click()
              focus(input)
              key(input, "ArrowDown")
              const selected = input.getAttribute("aria-activedescendant")
              context.check("Arrows move selection", selected === "command-demo-projects-create")
              await search("projects")
              context.check(
                "Server filters the results",
                context.root.querySelectorAll("[data-slot=Command_item]").length === 10,
              )
              context.check(
                "Morph preserves active ID",
                input.getAttribute("aria-activedescendant") === selected,
              )
              context.check("Morph preserves input focus", document.activeElement === input)
              key(input, "Enter")
              context.check(
                "Morphed items activate",
                document.getElementById("demo-notifications")?.textContent ===
                  "Create projects selected",
              )
              for (const query of ["s", "se", "set", "sett", "settings"]) {
                input.value = query
                input.dispatchEvent(new Event("input", { bubbles: true }))
              }
              context.check(
                "Throttle delivers the final query",
                await until(
                  () =>
                    context.root.querySelector<HTMLElement>("[data-slot=Command_list]")?.dataset
                      .query === "settings",
                ),
              )
              context.check(
                "Missing active item falls back by position",
                input.getAttribute("aria-activedescendant") === "command-demo-settings-create",
              )
              await search("no-such-action")
              context.check(
                "No matches leave the list empty",
                element(context.root, "[data-slot=Command_list]").children.length === 0,
              )
              context.check(
                "Empty results clear selection",
                !input.hasAttribute("aria-activedescendant"),
              )
              await search("")
              context.check(
                "Clearing the query restores 100 actions",
                context.root.querySelectorAll("[data-slot=Command_item]").length === 100,
              )
            } finally {
              await search(originalQuery)
              if (originalActive) document.getElementById(originalActive)?.click()
            }
          },
          button: (context) => {
            const buttons = context.root.querySelectorAll<HTMLButtonElement>("button")
            context.check("All six button variants render", buttons.length >= 8)
            const disabled = element<HTMLButtonElement>(context.root, "button:disabled")
            let clicks = 0
            const count = () => clicks++
            disabled.addEventListener("click", count)
            disabled.click()
            disabled.removeEventListener("click", count)
            context.check("Disabled button suppresses clicks", clicks === 0)
            const enabled = element<HTMLButtonElement>(context.root, "button:not(:disabled)")
            enabled.focus({ preventScroll: true })
            context.check("Enabled button receives focus", document.activeElement === enabled)
          },
          "input-group": (context) => {
            for (const control of context.root.querySelectorAll<HTMLElement>(
              "[data-slot=InputGroup_control]",
            )) {
              control.focus({ preventScroll: true })
              const style = getComputedStyle(control)
              context.check(
                "Group control has no inner focus outline",
                style.outlineStyle === "none",
              )
              context.check(
                "Group control has no inner border",
                [
                  style.borderTopWidth,
                  style.borderRightWidth,
                  style.borderBottomWidth,
                  style.borderLeftWidth,
                ].every((width) => width === "0px"),
              )
              context.check(
                "Group control has no inner focus ring",
                !style.getPropertyValue("--tw-ring-shadow").trim() ||
                  style.getPropertyValue("--tw-ring-shadow").trim() === "0 0 #0000",
              )
            }
          },
          slider: (context) => {
            const horizontal = element<HTMLInputElement>(
              context.root,
              "[data-orientation=horizontal]",
            )
            const vertical = element<HTMLInputElement>(context.root, "[data-orientation=vertical]")
            context.check(
              "Horizontal slider has a horizontal track",
              horizontal.getBoundingClientRect().width > horizontal.getBoundingClientRect().height,
            )
            context.check(
              "Vertical slider has a vertical track",
              vertical.getBoundingClientRect().height > vertical.getBoundingClientRect().width &&
                getComputedStyle(vertical).writingMode === "vertical-lr",
            )
            const marked = element<HTMLInputElement>(context.root, "input[list]")
            context.check(
              "Slider uses datalist markers",
              Array.from(marked.list?.options ?? [], (option) => option.value).join(",") ===
                "0,25,50,75,100",
            )
            const verticalMarked = element<HTMLInputElement>(context.root, "#vertical-markers-demo")
            context.check(
              "Vertical slider uses markers from high to low",
              Array.from(verticalMarked.list?.options ?? [], (option) => option.value).join(",") ===
                "100,75,50,25,0",
            )
            context.check(
              "Vertical tracks align",
              vertical.getBoundingClientRect().top === verticalMarked.getBoundingClientRect().top &&
                vertical.getBoundingClientRect().bottom ===
                  verticalMarked.getBoundingClientRect().bottom,
            )
            const horizontalRect = horizontal.getBoundingClientRect()
            const markedRect = marked.getBoundingClientRect()
            const verticalRect = vertical.getBoundingClientRect()
            const verticalMarkedRect = verticalMarked.getBoundingClientRect()
            context.check(
              "Horizontal and vertical sliders have equal spacing",
              Math.abs(
                markedRect.top +
                  markedRect.height / 2 -
                  horizontalRect.top -
                  horizontalRect.height / 2 -
                  (verticalMarkedRect.left +
                    verticalMarkedRect.width / 2 -
                    verticalRect.left -
                    verticalRect.width / 2),
              ) < 1,
            )
          },
          dialog: modal,
          "alert-dialog": modal,
          sheet: (context) => {
            modal(context)
            const sheet = element<HTMLDialogElement>(context.root, "dialog")
            const trigger = element<HTMLButtonElement>(context.root, "button[command=show-modal]")
            trigger.click()
            const bounds = sheet.getBoundingClientRect()
            const inside = {
              clientX: bounds.left + bounds.width / 2,
              clientY: bounds.top + bounds.height / 2,
            }
            const outside = {
              clientX: bounds.left > 1 ? bounds.left - 1 : bounds.right + 1,
              clientY: bounds.top + bounds.height / 2,
            }
            sheet.dispatchEvent(new PointerEvent("pointerdown", inside))
            sheet.dispatchEvent(new MouseEvent("click", { ...outside, bubbles: true }))
            context.check("Dragging from sheet content does not dismiss it", sheet.open)
            sheet.dispatchEvent(new PointerEvent("pointerdown", { ...outside, button: 2 }))
            sheet.dispatchEvent(new MouseEvent("click", { ...outside, button: 2 }))
            context.check("Outside right-click keeps sheet open", sheet.open)
            sheet.dispatchEvent(new PointerEvent("pointerdown", outside))
            sheet.dispatchEvent(new PointerEvent("pointercancel", outside))
            sheet.dispatchEvent(new MouseEvent("click", outside))
            context.check("Canceled outside gesture keeps sheet open", sheet.open)
            const scroll = scrollY
            sheet.dispatchEvent(new PointerEvent("pointerdown", outside))
            sheet.dispatchEvent(new MouseEvent("click", { ...outside, bubbles: true }))
            context.check("Outside click dismisses sheet", !sheet.open)
            context.check("Outside dismissal preserves scroll", scrollY === scroll)
            if (sheet.open) sheet.close()
          },
          drawer: (context) => {
            modal(context)
            const drawer = element<HTMLDialogElement>(context.root, "dialog")
            const trigger = element<HTMLButtonElement>(context.root, "button[command=show-modal]")
            const handle = element<HTMLButtonElement>(drawer, "[data-slot=Drawer_handle]")
            trigger.click()
            context.check(
              "Drawer handle has no focus outline",
              getComputedStyle(handle).outlineStyle === "none",
            )
            handle.click()
            context.check("Handle activation dismisses the drawer", !drawer.open)
            const capture = Object.getOwnPropertyDescriptor(handle, "setPointerCapture")
            const release = Object.getOwnPropertyDescriptor(handle, "releasePointerCapture")
            // Synthetic pointers cannot capture a real pointer; native gestures are checked by browser automation.
            handle.setPointerCapture = () => {}
            handle.releasePointerCapture = () => {}
            try {
              for (const gesture of [
                { distance: 30, type: "pointerup" },
                { distance: 100, type: "pointercancel" },
                {
                  distance: 100,
                  type: "pointerup",
                },
              ]) {
                if (!drawer.open) trigger.click()
                const transform = drawer.style.transform
                handle.dispatchEvent(
                  new PointerEvent("pointerdown", {
                    pointerId: 1,
                    isPrimary: true,
                    clientY: 20,
                  }),
                )
                handle.dispatchEvent(
                  new PointerEvent("pointermove", {
                    pointerId: 1,
                    isPrimary: true,
                    clientY: 20 + gesture.distance,
                  }),
                )
                context.check(
                  "Dragging moves the drawer downward",
                  drawer.style.transform === `translateY(${gesture.distance}px)`,
                )
                handle.dispatchEvent(
                  new PointerEvent(gesture.type, {
                    pointerId: 1,
                    isPrimary: true,
                    clientY: 20 + gesture.distance,
                  }),
                )
                context.check(
                  "Gesture restores drawer position",
                  drawer.style.transform === transform,
                )
                context.check(
                  gesture.type === "pointercancel"
                    ? "Canceled drag keeps drawer open"
                    : gesture.distance < 80
                      ? "Short drag keeps drawer open"
                      : "Downward drag dismisses drawer",
                  drawer.open === (gesture.type === "pointercancel" || gesture.distance < 80),
                )
              }
            } finally {
              if (capture) Object.defineProperty(handle, "setPointerCapture", capture)
              else Reflect.deleteProperty(handle, "setPointerCapture")
              if (release) Object.defineProperty(handle, "releasePointerCapture", release)
              else Reflect.deleteProperty(handle, "releasePointerCapture")
              if (drawer.open) drawer.close()
            }
          },
          popover: popovers,
          "dropdown-menu": popovers,
          menubar: popovers,
          "context-menu": async (context) => {
            const trigger = element<HTMLElement>(context.root, "[data-context-menu-target]")
            const menu = element<HTMLElement>(
              document,
              `#${CSS.escape(trigger.dataset.contextMenuTarget!)}`,
            )
            const rect = trigger.getBoundingClientRect()
            for (const buttons of [0, 2]) {
              const event = new MouseEvent("contextmenu", {
                bubbles: true,
                cancelable: true,
                buttons,
                clientX: rect.left + 20,
                clientY: rect.top + 20,
              })
              trigger.dispatchEvent(event)
              context.check("Context menu suppresses browser menu", event.defaultPrevented)
              if (buttons) {
                context.check("Menu waits for opening gesture to end", !popoverOpen(menu))
                trigger.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }))
              }
              context.check(
                `Context gesture (buttons=${buttons}) opens menu`,
                await until(() => popoverOpen(menu)),
              )
              if (popoverOpen(menu)) menu.hidePopover()
            }
          },
          "hover-card": async (context) => {
            const card = element<HTMLElement>(context.root, "[popover=manual]")
            const trigger = element<HTMLElement>(document, `#${CSS.escape(card.dataset.trigger!)}`)
            focus(trigger)
            context.check("Focus opens hover card", await until(() => popoverOpen(card)))
            if (popoverOpen(card)) popoverGeometry(context, card, trigger)
            blur(trigger)
            context.check("Blur closes hover card", await until(() => !popoverOpen(card)))
          },
          tooltip: async (context) => {
            // Tooltip scroll listeners must finish handling the runner's scroll before focus starts its opening timer.
            await afterLayout()
            const tip = element<HTMLElement>(context.root, "[popover=manual]")
            const trigger = element<HTMLElement>(document, `#${CSS.escape(tip.dataset.trigger!)}`)
            focus(trigger)
            context.check("Focus opens tooltip", await until(() => popoverOpen(tip)))
            if (popoverOpen(tip)) popoverGeometry(context, tip, trigger)
            blur(trigger)
            context.check("Blur closes tooltip", await until(() => !popoverOpen(tip)))
          },
          tabs: (context) => tabs(context, element(context.root, "[data-slot=Tabs]")),
          accordion: (context) => {
            const details = Array.from(context.root.querySelectorAll<HTMLDetailsElement>("details"))
            context.check("Accordion has multiple sections", details.length >= 2)
            for (const item of details) {
              element<HTMLElement>(item, "summary").click()
              context.check("Summary opens accordion content", item.open)
              context.check(
                "Named accordion keeps one section open",
                details.filter((item) => item.open).length === 1,
              )
            }
          },
          collapsible: (context) => {
            const details = element<HTMLDetailsElement>(context.root, "details")
            const summary = element<HTMLElement>(details, "summary")
            const height = context.root.getBoundingClientRect().height
            summary.click()
            context.check(
              "Summary reveals content",
              details.open && visible(element(details, ":scope > div")),
            )
            context.check(
              "Expanded preview keeps its height",
              context.root.getBoundingClientRect().height === height,
            )
            summary.click()
            context.check("Second activation hides content", !details.open)
            context.check(
              "Collapsed preview keeps its height",
              context.root.getBoundingClientRect().height === height,
            )
          },
          pagination: (context) => {
            const pagination = element<HTMLElement>(context.root, "[data-slot=Pagination]")
            const current = pagination.querySelectorAll("[aria-current=page]")
            context.check("Exactly one page is current", current.length === 1)
            const page = Number(current[0]?.textContent)
            const items = pagination.querySelectorAll("li > *")
            const previous = items[0]!
            const next = items[items.length - 1]!
            context.check(
              "Previous links to the preceding page or is disabled at the start",
              page === 1
                ? previous.getAttribute("aria-disabled") === "true" &&
                    !previous.hasAttribute("href")
                : previous.getAttribute("href") === `?page=${page - 1}#pagination`,
            )
            context.check(
              "Next links to the following page or is disabled at the end",
              page === 10
                ? next.getAttribute("aria-disabled") === "true" && !next.hasAttribute("href")
                : next.getAttribute("href") === `?page=${page + 1}#pagination`,
            )
          },
          resizable: (context) => {
            const handle = element<HTMLElement>(context.root, "[data-slot=Resizable_handle]")
            const panels = context.root.querySelectorAll<HTMLElement>("[data-slot=Resizable_panel]")
            const before = panels[0]!.getBoundingClientRect().width
            handle.focus({ preventScroll: true })
            key(handle, "ArrowRight")
            context.check(
              "ArrowRight resizes panels",
              panels[0]!.getBoundingClientRect().width > before,
            )
            for (let index = 0; index < 30; index++) key(handle, "ArrowLeft")
            const total = panels[0]!.offsetWidth + panels[1]!.offsetWidth
            context.check(
              "Resizing respects minimum sizes",
              panels[0]!.offsetWidth / total >= 0.19 && panels[1]!.offsetWidth / total >= 0.19,
            )
          },
          carousel: async (context) => {
            await afterLayout()
            const carousel = element<HTMLElement>(context.root, "[data-slot=Carousel]")
            const track = element<HTMLElement>(carousel, "[data-slot=Carousel_contentTrack]")
            const next = element<HTMLButtonElement>(carousel, "[data-slot=Carousel_next]")
            const previous = element<HTMLButtonElement>(carousel, "[data-slot=Carousel_previous]")
            context.check("Scrollbar is hidden", getComputedStyle(track).scrollbarWidth === "none")
            track.scrollTo({ left: 0, behavior: "instant" })
            context.check(
              "Next is enabled before scrolling",
              await until(() => track.scrollLeft < 1 && !next.disabled),
            )
            context.check("Previous is disabled at the start", await until(() => previous.disabled))
            next.click()
            context.check("Next scrolls to another slide", await until(() => track.scrollLeft > 10))
            await until(() => Math.abs(track.scrollLeft - track.clientWidth) < 1)
            context.check("Previous becomes available", !previous.disabled)
            key(carousel, "ArrowRight")
            context.check(
              "ArrowRight advances carousel",
              await until(() => track.scrollLeft > track.clientWidth + 10),
            )
            await until(() => Math.abs(track.scrollLeft - 2 * track.clientWidth) < 1)
            previous.click()
            context.check(
              "Previous scrolls back",
              await until(() => track.scrollLeft < 2 * track.clientWidth - 10),
            )
          },
          field: (context) => {
            const form = element<HTMLFormElement>(context.root, "form")
            const input = element<HTMLInputElement>(form, "#username-demo")
            input.value = ""
            context.check("Required field rejects empty value", !input.checkValidity())
            input.value = "tester"
            context.check("Valid value passes validation", input.checkValidity())
            form.requestSubmit()
            context.check(
              "Form submit runs demo handler",
              document.getElementById("demo-notifications")?.textContent === "Profile saved",
            )
          },
          label: (context) => {
            const label = element<HTMLLabelElement>(context.root, "label")
            label.click()
            context.check(
              "Label focuses its associated control",
              label.control === document.activeElement,
            )
          },
          progress: (context) => {
            const progress = element(context.root, "[role=progressbar]")
            const value = Number(progress.getAttribute("aria-valuenow"))
            context.check(
              "Progress exposes its value and bounds",
              value === 65 &&
                progress.getAttribute("aria-valuemin") === "0" &&
                progress.getAttribute("aria-valuemax") === "100",
            )
            const matrix = new DOMMatrix(
              getComputedStyle(element(progress, "[data-slot=Progress_indicator]")).transform,
            )
            context.check(
              "Progress fill matches accessible value",
              Math.abs(matrix.m41 / progress.getBoundingClientRect().width + 0.35) < 0.02,
            )
          },
          toast: async (context) => {
            element<HTMLButtonElement>(context.root, "[data-show-toast]").click()
            const toast = await until(() => !!document.querySelector("[data-slot=Toast]"))
            context.check("Action creates toast", toast)
            if (!toast) return
            const node = element<HTMLElement>(document, "[data-slot=Toast]")
            context.check(
              "Toast is an accessible live region",
              node.getAttribute("role") === "status" && node.getAttribute("aria-live") === "polite",
            )
            context.check(
              "Toast becomes visible",
              await until(() => getComputedStyle(node).opacity === "1" && visible(node), 3600),
            )
            context.check(
              "Toast dismisses after its duration",
              await until(() => !node.isConnected, 4600),
            )
          },
        }

        const staticSelectors: Record<string, string> = {
          badge: "[data-slot=Badge]",
          card: "[data-slot=Card_header],[data-slot=Card_content],[data-slot=Card_footer]",
          avatar: "[data-slot=Avatar]",
          kbd: "kbd",
          "button-group": "[data-slot=ButtonGroup]",
          input: "input[type=email]",
          textarea: "textarea",
          "input-group": "[data-slot=InputGroup]",
          checkbox: "input[type=checkbox]",
          switch: "input[role=switch]",
          "radio-group": "[data-slot=RadioGroup]",
          slider: "input[type=range]",
          "native-select": "select optgroup",
          combobox: "input[list]",
          toggle: "[data-slot=Toggle]",
          "toggle-group": "[data-slot=ToggleGroup]",
          breadcrumb: "nav[aria-label=breadcrumb] [aria-current=page]",
          item: "[data-slot=Item]",
          table: "table thead th,table tbody td",
          empty: "[data-slot=Empty_title],[data-slot=Empty_description]",
          alert: "[role=alert]",
          spinner: "svg[role=status]",
        }

        async function testComponent(context: Context) {
          const surface = context.root
          context.check("Preview is rendered", visible(surface))
          context.check(
            "Preview fits page width",
            surface.getBoundingClientRect().right <= document.documentElement.clientWidth + 1,
          )
          const selector = staticSelectors[context.result.id]
          const scenario = scenarios[context.result.id]
          context.check("Component has a registered test", !!selector || !!scenario)
          if (selector) {
            context.check(
              "Expected component structure exists",
              selector.split(",").every((selector) => !!surface.querySelector(selector)),
            )
          }
          if (scenario) await scenario(context)
          controls(context)
          if (context.result.id === "avatar") {
            const images = Array.from(surface.querySelectorAll<HTMLImageElement>("img"))
            const badge = element<HTMLElement>(surface, "[data-slot=Avatar_badge]")
            const bounds = badge.getBoundingClientRect()
            context.check(
              "Avatar badge is fully visible at the edge",
              document
                .elementsFromPoint(bounds.right - 1, bounds.top + bounds.height / 2)
                .some((node) => badge.contains(node)),
            )
            context.check(
              "Avatar image remains circular",
              images.every(
                (image) => parseFloat(getComputedStyle(image).borderRadius) >= image.width / 2,
              ),
            )
            context.check(
              "Avatar images load",
              await until(() => images.every((image) => image.complete && image.naturalWidth > 0)),
            )
          }
          if (context.result.id === "spinner") {
            context.check(
              "Loading animation is configured",
              Array.from(surface.querySelectorAll("svg")).some(
                (node) => getComputedStyle(node).animationName !== "none",
              ),
            )
          }
        }

        let running = false

        async function run(section: HTMLElement) {
          const result: Result = { id: section.id, checks: [], duration: 0 }
          const detail = element<HTMLDetailsElement>(section, "[data-test-result]")
          const summary = element<HTMLElement>(detail, "summary")
          const list = element<HTMLElement>(detail, "ul")
          const context: Context = {
            root: element<HTMLElement>(section, ".preview-surface"),
            result,
            check: (name, passed, detail) => result.checks.push({ name, passed, detail }),
          }
          if (
            document.querySelector("dialog[open]") ||
            Array.from(document.querySelectorAll("[popover]")).some(popoverOpen)
          ) {
            detail.dataset.testState = "failed"
            summary.textContent = "Close open dialogs and popovers, then test again."
            list.replaceChildren()
            detail.open = true
            const link = element<HTMLAnchorElement>(section, "[data-test-link]")
            link.hidden = false
            link.textContent = "Results · blocked"
            result.checks.push({
              name: "Close open dialogs and popovers before testing",
              passed: false,
            })
            return result
          }
          const scroll = { x: scrollX, y: scrollY }
          const focused =
            document.activeElement instanceof HTMLElement ? document.activeElement : undefined
          const restore = saveState(section)
          const notifications = element<HTMLElement>(document, "#demo-notifications")
          const notificationText = notifications.textContent
          const notificationClass = notifications.className
          const existingToasts = new Set(document.querySelectorAll("[data-slot=Toast]"))
          const runtimeErrors: Array<string> = []
          const onError = (event: ErrorEvent) => runtimeErrors.push(event.message)
          const onRejection = (event: PromiseRejectionEvent) =>
            runtimeErrors.push(String(event.reason))
          window.addEventListener("error", onError)
          window.addEventListener("unhandledrejection", onRejection)
          section.setAttribute("aria-busy", "true")
          const start = performance.now()
          try {
            resetFixture(section)
            context.root.scrollIntoView({ block: "center", behavior: "instant" })
            tabs(context, element<HTMLElement>(section, ":scope > [data-slot=Tabs]"))
            element<HTMLInputElement>(
              section,
              `input[name="preview-${section.id}"][value=preview]`,
            ).click()
            await testComponent(context)
          } catch (error) {
            context.check(
              "Test executes without an exception",
              false,
              error instanceof Error ? error.message : String(error),
            )
          } finally {
            for (const dialog of context.root.querySelectorAll<HTMLDialogElement>("dialog[open]"))
              dialog.close()
            for (const popover of context.root.querySelectorAll<HTMLElement>("[popover]")) {
              if (popoverOpen(popover)) popover.hidePopover()
            }
            if (document.activeElement instanceof HTMLElement) blur(document.activeElement)
            restore()
            for (const toast of document.querySelectorAll("[data-slot=Toast]")) {
              if (!existingToasts.has(toast)) toast.remove()
            }
            for (const toaster of document.querySelectorAll("[data-slot=Toaster]")) {
              if (!toaster.children.length) toaster.remove()
            }
            notifications.textContent = notificationText
            notifications.className = notificationClass
            window.scrollTo({ left: scroll.x, top: scroll.y, behavior: "instant" })
            focused?.focus({ preventScroll: true })
            window.removeEventListener("error", onError)
            window.removeEventListener("unhandledrejection", onRejection)
            context.check(
              "No browser runtime errors",
              runtimeErrors.length === 0,
              runtimeErrors.join("; ") || undefined,
            )
            result.duration = performance.now() - start
            section.removeAttribute("aria-busy")
          }
          const failed = result.checks.filter((check) => !check.passed).length
          detail.dataset.testState = failed ? "failed" : "passed"
          summary.textContent = `${failed ? "FAIL" : "PASS"} · ${
            result.checks.length - failed
          }/${result.checks.length} checks · ${Math.round(result.duration)}ms`
          list.replaceChildren(
            ...result.checks.map((check) => {
              const item = document.createElement("li")
              item.textContent = `${check.passed ? "PASS" : "FAIL"} · ${check.name}${check.detail ? ` — ${check.detail}` : ""}`
              item.dataset.testState = check.passed ? "passed" : "failed"
              return item
            }),
          )
          detail.open = true
          const link = element<HTMLAnchorElement>(section, "[data-test-link]")
          link.hidden = false
          link.textContent = `${failed ? "FAIL" : "PASS"} · Results`
          return result
        }

        document.addEventListener("click", async (event) => {
          const button =
            event.target instanceof Element
              ? event.target.closest<HTMLButtonElement>("[data-test-individual],[data-test-all]")
              : null
          if (!button || running) return
          running = true
          const controls = document.querySelectorAll<HTMLButtonElement>(
            "[data-test-individual],[data-test-all]",
          )
          for (const control of controls) control.disabled = true
          const all = button.hasAttribute("data-test-all")
          const sections = all
            ? Array.from(document.querySelectorAll<HTMLElement>("[data-doc-section]"))
            : [button.closest<HTMLElement>("[data-doc-section]")!]
          const start = performance.now()
          const results: Array<Result> = []
          button.textContent = "Testing…"
          try {
            for (const section of sections) {
              button.textContent = all
                ? `Testing ${results.length + 1}/${sections.length}…`
                : "Testing…"
              const result = await run(section)
              results.push(result)
              if (all)
                document.dispatchEvent(new CustomEvent("ui-test-complete", { detail: result }))
            }
            if (all) {
              const passed = results.filter((result) =>
                result.checks.every((check) => check.passed),
              ).length
              const summary = `${passed === results.length ? "PASS" : "FAIL"} · ${passed}/${results.length} components · ${Math.round(
                performance.now() - start,
              )}ms`
              const detail = element<HTMLElement>(document, "[data-test-all-result]")
              detail.dataset.testState = passed === results.length ? "passed" : "failed"
              element(detail, "[data-test-all-summary]").textContent = summary
              element(detail, "[data-test-all-list]").replaceChildren(
                ...results.map((result) => {
                  const item = document.createElement("li")
                  const link = document.createElement("a")
                  link.href = `#test-result-${result.id}`
                  link.className = "underline"
                  link.textContent = `${result.checks.every((check) => check.passed) ? "PASS" : "FAIL"} · ${result.id} · ${Math.round(
                    result.duration,
                  )}ms`
                  item.append(link)
                  return item
                }),
              )
              const link = element<HTMLAnchorElement>(document, "[data-test-all-link]")
              link.hidden = false
              link.textContent = `${passed}/${results.length} · Results`
            }
          } finally {
            button.textContent = all ? "Test all" : "Test"
            for (const control of controls) control.disabled = false
            running = false
          }
          document.dispatchEvent(
            new CustomEvent(all ? "ui-tests-complete" : "ui-test-complete", {
              detail: all ? results : results[0],
            }),
          )
        })
        document.body.dataset.testReady = "true"
      }),
    ]
  }),
)
