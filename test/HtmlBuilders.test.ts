import * as test from "bun:test"
import { h, Html } from "effect-start"
import { View } from "effect/ui"
import { Html as Ui } from "effect/ui/html"

test.it("uses Effect UI's actual roots, methods and nodes without hydration markers", () => {
  test.expect(Object.is(h.div, Ui.tags.div)).toBe(true)
  test.expect(Object.is(h.input, Ui.tags.input)).toBe(true)
  test.expect(h.text).toBe(View.text)
  const panel = h.div
    .id("panel")
    .class("box", false, "active")
    .key("internal")
    .style({ marginTop: "1rem", color: false })
    .pipe((element) => element.children(h.text("<Hello>")))
  test.expectTypeOf(panel).toMatchTypeOf<Html.Builder<"div">>()
  test.expect(View.isElementBuilder(panel)).toBe(true)
  const expected = '<div id="panel" class="box active" style="margin-top:1rem">&lt;Hello&gt;</div>'
  test.expect(Html.text(panel)).toBe(expected)
  test.expect(Html.text(View.toNode(panel))).toBe(expected)
  test.expect(Html.text(h.div)).toBe("<div></div>")
})

test.it("supports dynamic tags, SVG and arrays mixed with plain function components", () => {
  const Item = (label: string) => h.el("x-item", label).attrs({ "custom-slot": "name" })
  const icon = h.svg.attr("viewBox", "0 0 24 24").children(h.svgText("a&b"))
  test
    .expect(Html.text([h.br, h.div(Item("one"), [[Item("two"), false, null]], 0, 7n), icon]))
    .toBe(
      '<br><div><x-item custom-slot="name">one</x-item><x-item custom-slot="name">two</x-item>07</div>' +
        '<svg viewBox="0 0 24 24"><text>a&amp;b</text></svg>',
    )
})

test.it("serializes controlled fields, preferring properties over conflicting attributes", () => {
  const fields = [
    h.input.attrs({ value: "old", checked: true }).value('a"b').checked(false),
    h.input.props({ checked: true }).disabled(true),
    h.textarea.value("\n</textarea>"),
    h.details.open(true).children(h.summary("More")),
    h.dialog.attr("open", true).prop("open", false),
  ]
  test
    .expect(Html.text(fields))
    .toBe(
      '<input value="a&quot;b"><input disabled="" checked>' +
        "<textarea>\n\n&lt;/textarea&gt;</textarea>" +
        "<details open><summary>More</summary></details><dialog></dialog>",
    )
})

test.it("scopes a controlled select to its own options, including implicit option text", () => {
  const fields = [
    h.select
      .value("2")
      .children(
        h.option.selected(true).children("one"),
        h.optgroup(h.option.attr("value", 2).children("two"), h.option("2")),
      ),
    h.select.value("New York").children(h.option("  New   York ")),
    h.select.value("2").children(h.option(1), h.option(2)),
    h.select(h.option.selected(true).children("other")),
    h.datalist(h.option("New York")),
  ]
  test
    .expect(Html.text(fields))
    .toBe(
      '<select><option>one</option><optgroup><option value="2" selected>two</option><option>2</option></optgroup></select>' +
        "<select><option selected>  New   York </option></select>" +
        "<select><option>1</option><option selected>2</option></select>" +
        "<select><option selected>other</option></select><datalist><option>New York</option></datalist>",
    )
})

test.it("distinguishes ARIA state from boolean HTML attributes", () => {
  test
    .expect(Html.text(h.button.attrs({ "aria-pressed": false, disabled: false })))
    .toBe('<button aria-pressed="false"></button>')
})

test.it("ignores inherited attributes and properties on Effect nodes", () => {
  const node = View.build(new Ui.VoidElement<never>("input"), [])
  const attrs = Object.assign(Object.create({ hidden: true }), { id: "name" })
  const props = Object.assign(Object.create({ checked: true }), { value: "O'Brien" })
  test.expect(Html.text({ ...node, attrs, props })).toBe('<input id="name" value="O&#39;Brien">')
})

test.it("rejects malformed tag and attribute names and drops script URLs", () => {
  test.expect(() => Html.text(h.el("div><script"))).toThrow("Invalid HTML tag")
  test
    .expect(() => Html.text(h.div.attr("x onclick", "alert(1)")))
    .toThrow("Invalid HTML attribute")
  test.expect(Html.text(h.a.attr("href", " JAVASCRIPT\n:alert(1)").children("x"))).toBe("<a>x</a>")
  test
    .expect(Html.text(h.el("animate").attr("values", "/ok; javascript:alert(1)")))
    .toBe("<animate></animate>")
})

test.it("excludes mounted APIs and rejects unsupported behavior from external builders", () => {
  test.expectTypeOf(h).not.toHaveProperty("lazy")
  test.expectTypeOf(h).not.toHaveProperty("isRunning")
  test.expectTypeOf(h.button).not.toHaveProperty("on")
  test.expectTypeOf(h.button("Save")).not.toHaveProperty("onMount")
  test.expectTypeOf(h.input).not.toHaveProperty("ref")
  test.expectTypeOf(h.input).not.toHaveProperty("children")
  const external = new Ui.Element<never>("button")
  test
    .expect(() => Html.text(external.prop("innerHTML", "<b>")))
    .toThrow("Cannot serialize property")
  test
    .expect(() =>
      Html.text(
        external.on("click", () => {
          throw new Error("not called")
        }),
      ),
    )
    .toThrow("mounted component")
})

test.it("boolean true attributes render without value", () => {
  const node = h.button.attrs({ hidden: true, disabled: true, "data-active": true })

  const html = Html.text(node)

  test.expect(html).toBe("<button hidden disabled data-active></button>")
})

test.it("boolean false attributes are omitted", () => {
  const node = h.button.attrs({ hidden: false, disabled: false, "data-active": false })

  const html = Html.text(node)

  test.expect(html).toBe("<button></button>")
})

test.it("string attributes render with values", () => {
  const node = h.div.attrs({ id: "test", class: "my-class", "data-value": "hello" })

  const html = Html.text(node)

  test.expect(html).toBe('<div id="test" class="my-class" data-value="hello"></div>')
})

test.it("number attributes render with values", () => {
  const node = h.input.attrs({ type: "number", min: 0, max: 100, value: 50 })

  const html = Html.text(node)

  test.expect(html).toBe('<input type="number" min="0" max="100" value="50">')
})

test.it("null and undefined attributes are omitted", () => {
  const node = h.div.attrs({ "data-id": null, class: undefined, "data-test": "value" })

  const html = Html.text(node)

  test.expect(html).toBe('<div data-test="value"></div>')
})

test.it("mixed boolean and string attributes", () => {
  const node = h.input.attrs({
    type: "checkbox",
    checked: true,
    disabled: false,
    name: "test",
    value: "on",
  })

  const html = Html.text(node)

  test.expect(html).toBe('<input type="checkbox" checked name="test" value="on">')
})

test.it("data-* attributes with object values use single-quoted JSON", () => {
  const node = h.div.attrs({
    "data-signals": {
      draft: "",
      pendingDraft: "",
      username: "User123",
    },
  })

  const html = Html.text(node)

  test
    .expect(html)
    .toBe(`<div data-signals='{"draft":"","pendingDraft":"","username":"User123"}'></div>`)
})

test.it("data-* attributes with array values use single-quoted JSON", () => {
  const node = h.div.attrs({ "data-items": [1, 2, 3] })

  const html = Html.text(node)

  test.expect(html).toBe("<div data-items='[1,2,3]'></div>")
})

test.it("data-* attributes with nested object values use single-quoted JSON", () => {
  const node = h.div.attrs({
    "data-config": {
      user: { name: "John", active: true },
      settings: { theme: "dark" },
    },
  })

  const html = Html.text(node)

  test
    .expect(html)
    .toBe(
      `<div data-config='{"user":{"name":"John","active":true},"settings":{"theme":"dark"}}'></div>`,
    )
})

test.it("data-* object values with single quotes in values are escaped", () => {
  const node = h.div.attrs({
    "data-signals": {
      message: "it's a test",
      name: "O'Brien",
    },
  })

  const html = Html.text(node)

  test
    .expect(html)
    .toBe(`<div data-signals='{"message":"it&#39;s a test","name":"O&#39;Brien"}'></div>`)
})

test.it("data-* string values are not JSON stringified", () => {
  const node = h.div.attrs({ "data-value": "hello world" })

  const html = Html.text(node)

  test.expect(html).toBe('<div data-value="hello world"></div>')
})

test.it("non-data attributes with object values are not JSON stringified", () => {
  const node = h.div.attrs({ style: "color: red" })

  const html = Html.text(node)

  test.expect(html).toBe('<div style="color: red"></div>')
})

test.it("script with function child renders as IIFE", () => {
  const handler = (e: { window: Window; target: HTMLScriptElement }) => {
    void e.window.document.title
    void e.target
  }

  const node = h.script(handler)

  const html = Html.text(node)

  test
    .expect(html)
    .toBe(`<script>(${handler.toString()})({window,target:document.currentScript})</script>`)
})

test.describe("raw text escaping", () => {
  test.it("script children escapes closing tag", () => {
    const html = Html.text(h.script('console.log("</script>")'))

    test.expect(html).toBe('<script>console.log("<\\/script>")</script>')
    test.expect(html).not.toContain("</script><")
  })

  test.it("style children escapes closing tag", () => {
    const html = Html.text(h.style('div::after { content: "</style>" }'))

    test.expect(html).toBe('<style>div::after { content: "<\\/style>" }</style>')
    test.expect(html).not.toContain("</style><")
  })

  test.it("script Html.unsafe child escapes closing tag", () => {
    const html = Html.text(h.script(Html.unsafe('console.log("</script>")')))

    test.expect(html).toBe('<script>console.log("<\\/script>")</script>')
  })

  test.it("case-insensitive closing tags are escaped", () => {
    const html = Html.text(h.script('x = "</Script></SCRIPT></sCrIpT>"'))

    test.expect(html).toBe('<script>x = "<\\/Script><\\/SCRIPT><\\/sCrIpT>"</script>')
  })

  test.it("closing tag with whitespace is escaped", () => {
    const html = Html.text(h.script('x = "</script >"'))

    test.expect(html).toBe('<script>x = "<\\/script >"</script>')
  })

  test.it("XSS via script injection in script children", () => {
    const userInput = '</script><script>alert("xss")</script>'
    const html = Html.text(h.script(`var data = "${userInput}"`))

    test.expect(html).not.toMatch(/<\/script.*<script/i)
  })

  test.it("XSS via script injection in style children", () => {
    const userInput = '</style><script>alert("xss")</script>'
    const html = Html.text(h.style(`div::after { content: "${userInput}" }`))

    test.expect(html).not.toMatch(/<\/style.*<script/i)
  })

  test.it("XSS via script injection in Html.unsafe child", () => {
    const userInput = '</script><script>alert("xss")</script>'
    const html = Html.text(h.script(Html.unsafe(`var data = "${userInput}"`)))

    test.expect(html).not.toMatch(/<\/script.*<script/i)
  })

  test.it("function child with closing tag in string literal", () => {
    const html = Html.text(
      h.script((e: { window: Window; target: HTMLScriptElement }) => {
        const x = "</script><script>alert(1)</script>"
        e.window.document.title = x
      }),
    )

    test.expect(html).not.toMatch(/<\/script.*<script/i)
  })

  test.it("multiple closing tags in one string", () => {
    const html = Html.text(h.script('a = "</script>"; b = "</script>"'))

    test.expect(html).toBe('<script>a = "<\\/script>"; b = "<\\/script>"</script>')
  })

  test.it("partial closing tag sequences are escaped", () => {
    const html = Html.text(h.script('x = "</" + "script>"'))

    test.expect(html).toBe('<script>x = "<\\/" + "script>"</script>')
  })

  test.it("style Html.unsafe child escapes closing tag", () => {
    const html = Html.text(h.style(Html.unsafe('div::after { content: "</style>" }')))

    test.expect(html).not.toMatch(/<\/style.*</)
  })

  test.it("escaped output is still valid JS", () => {
    const html = Html.text(h.script('var x = "</script>"'))

    const content = html.replace("<script>", "").replace("</script>", "")
    const fn = new Function(content)
    fn()
  })
})

test.it("script with arrow function child renders as IIFE", () => {
  const node = h.script((e: { window: Window; target: HTMLScriptElement }) => {
    e.window.alert("test")
  })

  const html = Html.text(node)

  test.expect(html).toContain("<script>(")
  test.expect(html).toContain("window.alert")
})

test.it("script with string child renders without escaping", () => {
  const node = h.script("console.log('hello')")

  const html = Html.text(node)

  test.expect(html).toBe("<script>console.log('hello')</script>")
})

test.it("script with string child preserves ampersands and quotes", () => {
  const node = h.script('if (a && b) { console.log("yes") }')

  const html = Html.text(node)

  test.expect(html).toBe('<script>if (a && b) { console.log("yes") }</script>')
})

test.it("style tag content is not escaped", () => {
  const node = h.style(".foo > .bar { content: '&'; }")

  const html = Html.text(node)

  test.expect(html).toBe("<style>.foo > .bar { content: '&'; }</style>")
})

test.it("script with attributes and no children", () => {
  const node = h.script.attrs({ type: "module", src: "https://example.com/app.js" })

  const html = Html.text(node)

  test.expect(html).toBe('<script type="module" src="https://example.com/app.js"></script>')
})

test.it("normal tag string content is escaped", () => {
  const node = h.div("a && b")

  const html = Html.text(node)

  test.expect(html).toBe("<div>a &amp;&amp; b</div>")
})

test.it("string children that look like HTML are escaped", () => {
  const html = Html.text(h.div('<script>alert("xss")</script>'))

  test.expect(html).toBe("<div>&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt;</div>")
})

test.it("interpolated user input in builder is escaped", () => {
  const userInput = '<img src=x onerror="alert(1)">'
  const html = Html.text(h.p(userInput))

  test.expect(html).not.toContain("<img")
  test.expect(html).toContain("&lt;img")
})

test.it("data-* function values are serialized with toString", () => {
  const node = h.div.attrs({ "data-on:click": (e) => e.currentTarget.focus() })

  const html = Html.text(node)

  test.expect(html).toContain("data-on:click=")
  test.expect(html).toContain("currentTarget.focus")
})

test.it("data-* object values don't render as [object Object]", () => {
  const html = Html.text(
    h.div.attrs({ "data-signals": { isOpen: false, count: 42 } }).children("content"),
  )

  test.expect(html).toBe(`<div data-signals='{"isOpen":false,"count":42}'>content</div>`)
  test.expect(html).not.toContain("[object Object]")
})

test.it("data-computed object values preserve function leaves", () => {
  const html = Html.text(
    h.div
      .attrs({
        "data-computed": {
          listening: (e) => e.signals.speechState !== "idle",
          statusText: (e) => {
            return (
              {
                idle: "Idle",
                listening: "Listening",
              }[String(e.signals.speechState)] ?? "Idle"
            )
          },
        },
      })
      .children("content"),
  )

  test.expect(html).toContain("data-computed='")
  test.expect(html).toContain('"listening":')
  test.expect(html).toContain("e.signals.speechState")
  test.expect(html).not.toContain(`data-computed='{}'`)
})

test.it("Html.unsafe child injects html without escaping", () => {
  const html = Html.text(h.div(Html.unsafe('<span class="bold">hello & world</span>')))

  test.expect(html).toBe('<div><span class="bold">hello & world</span></div>')
})

test.it("builder component with data-* object values", () => {
  function TestComponent() {
    return h.div.attrs({ "data-signals": { isOpen: false } }).children(h.span("nested"))
  }

  const html = Html.text(TestComponent())

  test.expect(html).toBe(`<div data-signals='{"isOpen":false}'><span>nested</span></div>`)
})
