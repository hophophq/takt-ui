import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import { Button, Callout, Icon, IconButton } from "@hophop-ai/takt";

test("the icon library renders each HopHop drawing and resolves aliases", () => {
  assert.equal(Icon.names.length, 188);
  for (const name of Icon.names) {
    const svg = render(h(Icon, { name }));
    assert.match(svg, /viewBox="0 0 16 16"/);
    assert.match(svg, /aria-hidden="true"/);
    assert.match(svg, /<(path|rect|circle|ellipse) /);
    for (const [, mask] of svg.matchAll(/mask="url\(#([^)]+)\)"/g))
      assert(svg.includes('id="' + mask + '"'));
  }
  for (const [name, target] of Object.entries(Icon.aliases)) {
    assert(Icon.names.includes(target));
    assert.equal(render(h(Icon, { name })), render(h(Icon, { name: target })));
  }
  assert.equal(render(h(Icon, { name: "constructor" })), "");
});
test("icons scope mask IDs per instance and expose labels on request", () => {
  const svg = render(
    h(
      "div",
      {},
      h(Icon, { name: "van", label: "Delivery", size: 32, color: "red" }),
      h(Icon, { name: "van" }),
    ),
  );
  assert.match(svg, /width="32" height="32"/);
  assert.match(svg, /color="red" role="img" aria-label="Delivery"/);
  const ids = [...svg.matchAll(/<mask id="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, 2);
});

test("icon props take a library name or a custom mark, and keep plain text", () => {
  const named = render(h(IconButton, { icon: "van", label: "Vehicle" }));
  assert.equal(named.match(/<svg/g)?.length, 1);
  const van = render(h(Icon, { name: "van" })).match(/ d="[^"]+"/)[0];
  assert(named.includes(van));
  const Mark = ({ size }) => h("svg", { "data-mark": "", width: size });
  assert.match(
    render(h(Button, { icon: Mark }, "Open")),
    /<svg data-mark="" width="16"/,
  );
  assert.match(render(h(Button, { icon: "Draft" }, "Save")), />Draft</);
  assert.doesNotMatch(render(h(Button, { icon: "Draft" }, "Save")), /<svg/);
  assert.match(render(h(Callout, { tone: "warning" }, "Check")), /<svg/);
  for (const name of ["arrow-left", "menu", "grip", "redo", "reset"])
    assert(Icon.names.includes(name));
});
