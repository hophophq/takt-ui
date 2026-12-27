import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  Button,
  Calendar,
  MoneyInput,
  NumberInput,
  Accordion,
  Stepper,
  DatePicker,
  MultiSelect,
} from "@hophop-ai/takt";
const noop = () => {};

test("a disabled action with an explanation can receive focus without submitting", () => {
  const html = render(
    h(
      Button,
      {
        icon: "plus",
        type: "submit",
        disabled: true,
        disabledReason: "Choose a crew",
      },
      "Book",
    ),
  );
  assert.match(html, /aria-disabled="true"/);
  assert.match(html, /type="button"/);
  assert.doesNotMatch(html, / disabled=/);
  const id = html.match(/aria-describedby="([^"]+)"/)?.[1];
  assert.ok(id && html.includes('id="' + id + '">Choose a crew</span>'));
  assert.match(html, /<svg/);
  assert.match(render(h(Button, { disabled: true }, "Book")), / disabled=/);
});

test("numeric controls submit unformatted values and respect currency precision", () => {
  for (const [currency, valueCents, display] of [
    ["EUR", 125042, "1.250,42"],
    ["JPY", 1250, "1.250"],
    ["KWD", 1250421, "1.250,421"],
  ]) {
    const html = render(
      h(MoneyInput, { currency, valueCents, onValueChange: noop, name: "net" }),
    );
    assert.ok(html.includes('value="' + display + '"'));
    assert.match(
      html,
      new RegExp(
        '<input type="hidden"[^>]*name="net"[^>]*value="' + valueCents + '"',
      ),
    );
  }
  const html = render(
    h(NumberInput, {
      value: 3.5,
      max: 3.5,
      stepper: true,
      name: "length",
      onValueChange: noop,
    }),
  );
  assert.match(html, /aria-label="Increase" disabled/);
  assert.match(html, /name="length" value="3.5"/);
});

test("calendar handles leap days, availability and a single tab stop", () => {
  const html = render(
    h(Calendar, {
      value: "2028-02-29",
      min: "2028-02-12",
      isDateAvailable: (day) => day !== "2028-02-14",
    }),
  );
  assert.equal((html.match(/data-day=/g) ?? []).length, 29);
  assert.equal((html.match(/tabindex="0"/gi) ?? []).length, 1);
  assert.match(html, /aria-pressed="true"[^>]*data-day="2028-02-29"/);
  for (const day of ["11", "14"])
    assert.match(
      html,
      new RegExp('data-day="2028-02-' + day + '"[^>]*aria-disabled="true"'),
    );
  const input = render(
    h(DatePicker, { value: "2028-02-29", onChange: noop, name: "visit" }),
  );
  assert.match(input, /name="visit" value="2028-02-29"/);
});

test("step and disclosure controls expose their state", () => {
  const html = render(
    h(
      Accordion,
      { defaultValue: ["a"] },
      h(Accordion.Item, { title: "Survey", value: "a" }, "Details"),
      h(Accordion.Item, { title: "Install", value: "b" }, "More"),
    ),
  );
  assert.match(html, /aria-expanded="true"/);
  assert.match(html, /aria-expanded="false"/);
  const steps = render(
    h(Stepper, {
      current: "b",
      steps: [
        { id: "a", label: "Survey" },
        { id: "b", label: "Install" },
      ],
      onStepClick: noop,
    }),
  );
  assert.match(steps, /aria-current="step"/);
  assert.match(steps, /Survey, complete/);
  const trades = render(
    h(MultiSelect, {
      value: ["roof", "pv"],
      options: [
        { label: "Roofing", value: "roof" },
        { label: "Solar", value: "pv" },
      ],
      maxTags: 1,
      onChange: noop,
    }),
  );
  assert.match(trades, /Roofing/);
  assert.ok(trades.includes("+1"));
});
