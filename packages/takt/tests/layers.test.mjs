import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  Button,
  Dialog,
  Popover,
  Tooltip,
  Tabs,
  Toast,
  Stack,
  Skeleton,
  Separator,
  Table,
} from "@hophop-ai/takt";

test("closed overlays compose a single trigger without rendering panel contents", () => {
  for (const Root of [Dialog, Popover]) {
    const html = render(
      h(
        Root,
        { open: false },
        h(Root.Trigger, { render: h(Button, null, "Details") }),
        h(
          Root.Content,
          Root === Dialog ? { title: "Panel" } : { "aria-label": "Panel" },
          "Inner content",
        ),
      ),
    );
    assert.equal(html.match(/<button/g).length, 1);
    assert.match(html, /aria-haspopup="dialog"/);
    assert.match(html, /aria-expanded="false"/);
    assert.doesNotMatch(html, /Inner content/);
  }
});

test("dialog title and optional description label the open panel", () => {
  function dialog(description) {
    return render(
      h(
        Dialog,
        { defaultOpen: true },
        h(
          Dialog.Content,
          { title: "Review", description, closeLabel: "Schließen" },
          h(Dialog.Close, null, h(Button, null, "Cancel")),
        ),
      ),
    );
  }
  const html = dialog("Check details");
  const title = html.match(/aria-labelledby="([^"]+)"/)[1];
  const text = html.match(/aria-describedby="([^"]+)"/)[1];
  assert(
    html.includes('id="' + title + '"') && html.includes('id="' + text + '"'),
  );
  assert.match(html, /aria-label="Schließen"/);
  assert.doesNotMatch(dialog(undefined), /aria-describedby/);
});

test("tooltip keeps an icon button’s accessible name before opening", () => {
  const html = render(
    h(
      Tooltip,
      { content: "Toggle favorite" },
      h(Button, { "aria-label": "Favorite" }),
    ),
  );
  assert.match(html, /aria-label="Favorite"/);
  assert.doesNotMatch(html, /Toggle favorite/);
});

test("tabs select the initial panel and keep disabled controls disabled", () => {
  const html = render(
    h(
      Tabs,
      { defaultValue: "one" },
      h(
        Tabs.List,
        { "aria-label": "Schedule" },
        h(Tabs.Trigger, { value: "one" }, "Today"),
        h(Tabs.Trigger, { value: "two", disabled: true }, "Later"),
      ),
      h(Tabs.Content, { value: "one" }, "Visit"),
      h(Tabs.Content, { value: "two" }, "Hidden date"),
    ),
  );
  assert.match(html, /role="tablist"/);
  assert.equal(html.match(/aria-selected="true"/g).length, 1);
  assert.match(html, /disabled=""/);
  assert.match(html, /Visit/);
  assert.doesNotMatch(html, /Hidden date/);
});

test("a closed toast reserves a viewport without announcing a message", () => {
  const html = render(
    h(Toast.Provider, null, h(Toast, { open: false, title: "Complete" })),
  );
  assert.match(html, /tk-toast-list/);
  assert.doesNotMatch(html, /Complete/);
});

test("skeletons are decorative with static and sized variants", () => {
  const html = render(
    h(Skeleton, { width: 48, shape: "circle", animated: false }),
  );
  assert.match(html, /aria-hidden="true"/);
  assert.match(html, /width:48px/);
  assert.match(html, /data-animated="false"/);
});

test("separator distinguishes visual spacing from document structure", () => {
  assert.match(render(h(Separator)), /role="none"/);
  const named = render(h(Separator, { label: "or" }));
  assert.match(named, /aria-label="or"/);
  assert.match(named, /role="separator"/);
  assert.match(named, />or</);
  const html = render(
    h(Separator, { orientation: "vertical", decorative: false }),
  );
  assert.match(html, /role="separator"/);
  assert.match(html, /aria-orientation="vertical"/);
});

test("empty table preserves native markup, keyboard access and an empty message", () => {
  const html = render(
    h(
      Table,
      { "aria-label": "Visits", density: "compact" },
      h("thead", null, h("tr", null, h("th", { scope: "col" }, "Date"))),
      h("tbody", null, h("tr", null, h("td", null, "No visits"))),
    ),
  );
  assert.match(html, /tabindex="0"/i);
  assert.match(html, /<table aria-label="Visits"/);
  assert.match(html, /scope="col"/);
  assert.match(html, /No visits/);
});

test("Stack applies the HopHop spacing defaults and wraps rows only", () => {
  const column = render(h(Stack, { wrap: true }, "Content"));
  assert.match(column, /data-direction="column"/);
  assert.match(column, /data-align="stretch"/);
  assert.match(column, /data-gap="lg"/);
  assert.doesNotMatch(column, /data-wrap|style=/);
  const row = render(
    h(
      Stack,
      {
        as: "section",
        "aria-label": "Actions",
        direction: "row",
        gap: "sm",
        wrap: true,
        justify: "end",
      },
      "Actions",
    ),
  );
  assert.match(row, /^<section aria-label="Actions"/);
  assert.match(row, /data-align="center"/);
  assert.match(row, /data-gap="sm"/);
  assert.match(row, /data-wrap="true"/);
  assert.match(row, /data-justify="end"/);
  assert.doesNotMatch(row, /style=/);
});
