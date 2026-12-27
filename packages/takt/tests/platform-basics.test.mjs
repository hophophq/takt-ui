import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  RadioGroup,
  CheckboxGroup,
  Slider,
  TextLink,
  Breadcrumbs,
  Collapsible,
  Callout,
} from "@hophop-ai/takt";
const options = [
  { value: "a", label: "Site" },
  { value: "b", label: "Video", disabled: true },
];
const noop = () => {};
test("radio choices share a name and support an empty selection", () => {
  const html = render(
    h(RadioGroup, {
      options,
      "aria-label": "Visit",
      value: null,
      onChange: noop,
    }),
  );
  assert.match(html, /role="radiogroup" aria-label="Visit"/);
  assert.doesNotMatch(html, /checked=/);
  const names = Array.from(html.matchAll(/name="([^"]+)"/g), (m) => m[1]);
  assert.equal(names.length, 2);
  assert.equal(names[0], names[1]);
  assert.match(html, /disabled=""/);
});
test("all five choice styles retain native form values, including disabled options", () => {
  for (const variant of ["list", "cards", "pills", "tiles", "pictures"]) {
    const html = render(
      h(CheckboxGroup, {
        options,
        variant,
        name: "jobs",
        value: ["a", "b"],
        onChange: noop,
      }),
    );
    assert.match(html, new RegExp('data-variant="' + variant + '"'));
    assert.equal(html.match(/type="checkbox"/g).length, 2);
    assert.equal(html.match(/checked=""/g).length, 2);
    assert.equal(html.match(/name="jobs"/g).length, 2);
    assert.match(html, /disabled=""/);
  }
});
test("slider supplies the formatted value and handles a zero-width range", () => {
  const html = render(
    h(Slider, {
      value: 10,
      min: 10,
      max: 10,
      disabled: true,
      valueLabel: (n) => n + " m",
      onChange: noop,
    }),
  );
  assert.match(html, /aria-valuetext="10 m"/);
  assert.match(html, /disabled=""/);
  assert.doesNotMatch(html, /NaN|Infinity/);
});
test("only external text links open a new tab", () => {
  const link = (external) =>
    render(h(TextLink, { href: "/help", external }, "Help"));
  assert.doesNotMatch(link(false), /target=/);
  assert.match(link(true), /target="_blank" rel="noreferrer"/);
});
test("breadcrumbs fold long paths while preserving the root and current page", () => {
  const items = ["One", "Two", "Three", "Four", "Five"].map((label) => ({
    label,
    href: "/" + label,
  }));
  const html = render(h(Breadcrumbs, { items }));
  assert.match(html, /Show 2 more levels/);
  assert.match(html, /href="\/One"/);
  assert.doesNotMatch(html, /href="\/(Two|Five)"/);
  assert.match(html, /aria-current="page"><span>Five/);
  assert.match(
    render(h(Breadcrumbs, { items: [], current: "Quote" })),
    /aria-current="page">Quote/,
  );
});
test("controlled collapsibles keep the panel mounted and preserve a zero count", () => {
  const html = render(
    h(
      Collapsible,
      { title: "Photos", defaultOpen: true, open: false, count: 0 },
      "Details",
    ),
  );
  assert.match(html, /aria-expanded="false"/);
  assert.match(html, />0<\/span>/);
  assert.match(html, /hidden="">Details/);
});
test("callouts separate alert, disclosure and dialog semantics", () => {
  const show = (props) =>
    render(h(Callout, { title: "Changes", ...props }, "Notes"));
  assert.match(show({ tone: "danger" }), /role="alert"/);
  assert.doesNotMatch(
    show({ tone: "warning", icon: null }),
    /role="alert"|<svg/,
  );
  assert.match(show({ onOpen: noop }), /aria-haspopup="dialog"/);
  const collapsed = show({ onExpandedChange: noop, summary: "Review" });
  assert.match(collapsed, /aria-expanded="false"/);
  assert.doesNotMatch(collapsed, /Notes/);
  assert.match(show({ onExpandedChange: noop, expanded: true }), /Notes/);
});
