import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  Button,
  ButtonGroup,
  Avatar,
  AvatarGroup,
  Badge,
  Checkbox,
  DropdownMenu,
  Input,
  Select,
  Switch,
} from "@hophop-ai/takt";

test("button groups label their actions and loading prevents submission", () => {
  const html = render(
    h(
      ButtonGroup,
      { "aria-label": "Task actions" },
      h(Button, { loading: true }, "Save"),
      h(Button, { type: "submit" }, "Send"),
    ),
  );
  assert.match(html, /role="group"/);
  assert.match(html, /aria-label="Task actions"/);
  assert.match(html, /type="button" disabled="" aria-busy="true"/);
  assert.match(html, /type="submit"/);
});

test("avatars keep a name and a fallback before the photo loads", () => {
  const html = render(h(Avatar, { name: "Ana de Silva", src: "/person.png" }));
  assert.match(html, /aria-label="Ana de Silva"/);
  assert.match(html, />AD<\/span>/);
  assert.match(html, /<img[^>]+hidden/);
  assert.match(render(h(Avatar, { name: "   " })), />\?<\/span>/);
  assert.match(
    render(h(Avatar, { name: "Ana", fallback: "A!" })),
    />A!<\/span>/,
  );
});

test("avatar groups limit visible people and handle empty groups", () => {
  const people = ["Jo", "Lin", "Lea"].map((name) =>
    h(Avatar, { key: name, name }),
  );
  const group = (children) =>
    render(h(AvatarGroup, { "aria-label": "Crew", max: 1 }, children));
  assert.match(group(people), />\+2</);
  assert.equal(group(people).match(/role="img"/g).length, 1);
  assert.doesNotMatch(group([]), /\+0/);
});

test("menu composition leaves one labelled, collapsed trigger", () => {
  const html = render(
    h(
      DropdownMenu,
      null,
      h(DropdownMenu.Trigger, { render: h(Button, null, "Actions") }),
      h(DropdownMenu.Content, null, h(DropdownMenu.Item, null, "Copy")),
    ),
  );
  assert.equal(html.match(/<button/g).length, 1);
  assert.match(html, /aria-haspopup="menu"/);
  assert.match(html, /aria-expanded="false"/);
  assert.doesNotMatch(html, /Copy/);
});

test("text errors override hints and preserve existing description IDs", () => {
  const html = render(
    h(Input, {
      id: "job",
      label: "Job",
      hint: "hint",
      error: "Too short",
      "aria-describedby": "help",
    }),
  );
  assert.match(html, /for="job"/);
  assert.match(html, /aria-invalid="true"/);
  assert.match(html, /aria-describedby="help job-description"/);
  assert.match(html, /id="job-description" role="alert">Too short/);
  assert.doesNotMatch(html, /hint/);
});

test("JSX options use the same Takt picker as data options", () => {
  const grouped = render(
    h(
      Select,
      { label: "Height", name: "height" },
      h(
        "optgroup",
        { label: "Metric" },
        h("option", { disabled: true }, "Unavailable"),
        h("option", { value: 0 }, 0, " m"),
      ),
    ),
  );
  assert.match(grouped, /class="tk-control tk-picker/);
  assert.match(grouped, /<button[^>]+>.*<span>0 m<\/span>/);
  assert.match(grouped, /<select[^>]+hidden/);
  assert.match(grouped, /<option value="0" selected/);
  const empty = render(
    h(Select, {
      value: "",
      required: true,
      options: [{ value: "", label: "Unassigned" }],
    }),
  );
  assert.equal(empty.match(/<option /g)?.length, 1);
});

test("selection, checkbox and switch keep their form values", () => {
  const html = render(
    h(
      Select,
      { label: "Priority", name: "priority", defaultValue: "low" },
      h("option", { value: "low" }, "Low"),
    ),
  );
  assert.match(html, /<option [^>]*selected/);
  assert.match(
    render(h(Checkbox, { label: "Send", defaultChecked: true })),
    /checked=""/,
  );
  assert.match(
    render(h(Switch, { label: "Send", disabled: true })),
    /role="switch"/,
  );
  assert.match(
    render(h(Badge, { variant: "success", dot: true }, "Paid")),
    /Paid/,
  );
});

test("platform button defaults and legacy sizes map to the same design", () => {
  const button = render(h(Button, null, "Save"));
  assert.match(button, /data-variant="secondary"/);
  assert.match(button, /data-size="sm"/);
  const old = render(
    h(Button, { variant: "destructive", size: "base" }, "Delete"),
  );
  assert.equal(
    old,
    render(h(Button, { variant: "danger", size: "md" }, "Delete")),
  );
  assert.match(
    render(h(ButtonGroup, { label: "Actions" }, "Save")),
    /aria-label="Actions"/,
  );
});

test("platform avatars use initials, stable solid colors and a count in slot three", () => {
  const people = ["Anna Weber", "Jonas Keller", "Kai", "Lea", "Zoe"].map(
    (name) => ({ name }),
  );
  const html = render(h(AvatarGroup, { people }));
  assert.match(html, /width:24px/);
  assert.match(html, /--tk-tag-amber-solid/);
  assert.match(html, />AW</);
  assert.equal(html.match(/role="img"/g).length, 2);
  assert.match(html, />\+3</);
  assert.match(render(h(Avatar, { name: "ana.martin@example.com" })), />AM</);
  assert.match(render(h(Avatar, { name: null })), />\?</);
});
