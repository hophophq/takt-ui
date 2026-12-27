import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  CodeBlock,
  CopyButton,
  Combobox,
  Field,
  FieldSet,
  SegmentedControl,
  Toolbar,
  StageMeter,
  PageHeader,
  EmptyState,
} from "@hophop-ai/takt";

test("combobox renders the chosen label without issuing a search", () => {
  const html = render(
    h(Combobox, {
      "aria-label": "Site",
      value: { value: "42", label: "West roof" },
      onChange: () => {},
      loadOptions: () => assert.fail(),
      disabled: true,
      invalid: true,
    }),
  );
  assert.match(html, /West roof/);
  assert.match(html, /disabled=""/);
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /aria-expanded="false"/);
});

test("field labels, validation and group legend remain connected", () => {
  const html = render(
    h(
      FieldSet,
      { legend: "Location" },
      h(
        Field,
        {
          htmlFor: "street",
          label: "Street",
          description: "Start typing",
          error: "Required",
        },
        h("input", { id: "street" }),
      ),
    ),
  );
  assert.match(html, /<legend>Location<\/legend>/);
  assert.match(html, /for="street"/);
  assert.match(html, /role="alert">Required/);
  assert.doesNotMatch(html, /Start typing/);
});

test("segmented control exposes one selected tab stop and names icon buttons", () => {
  const html = render(
    h(SegmentedControl, {
      "aria-label": "View",
      items: [
        { value: "a", label: "A" },
        { value: "b", icon: "tray", ariaLabel: "Inbox" },
      ],
      value: "b",
      onChange: () => {},
    }),
  );
  assert.match(html, /role="radiogroup"/);
  assert.equal(html.match(/tabindex="0"/gi)?.length, 1);
  assert.match(html, /aria-checked="true" aria-label="Inbox"/);
});

test("toolbar separates actions without submitting the parent form", () => {
  const html = render(
    h(
      Toolbar,
      { label: "Actions" },
      h(Toolbar.Separator),
      h(CopyButton, { value: "secret", label: "Copy ID" }),
    ),
  );
  assert.match(html, /role="toolbar"/);
  assert.match(html, /role="separator"/);
  assert.match(html, /type="button"/);
  assert.match(html, /aria-label="Copy ID"/);
  assert.doesNotMatch(html, /secret/);
});

test("code renders as text and can omit all actions", () => {
  const html = render(
    h(CodeBlock, {
      code: "<script>test()</script>",
      wrap: true,
      copyable: false,
    }),
  );
  assert.match(html, /&lt;script&gt;/);
  assert.doesNotMatch(html, /<script|<button/);
  assert.match(html, /data-wrap="true"/);
});

test("meter distinguishes completed, current and remaining steps", () => {
  const html = render(
    h(StageMeter, { steps: ["One", "Two", "Three"], current: 1 }),
  );
  assert.match(html, /aria-hidden="true"/);
  assert.match(
    html,
    /data-state="done".*data-state="current".*data-state="next"/,
  );
});

test("page heading level and empty state respect their context", () => {
  assert.match(render(h(PageHeader, { title: "Inbox" })), /<h1>/);
  assert.match(render(h(PageHeader, { title: "Requests", as: "h2" })), /<h2>/);
  const html = render(
    h(EmptyState, { title: "No requests", icon: "tray", size: "sm" }),
  );
  assert.match(html, /No requests/);
  assert.doesNotMatch(html, /<svg|<button/);
});
