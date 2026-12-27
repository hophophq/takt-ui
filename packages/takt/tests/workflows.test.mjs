import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import * as T from "@hophop-ai/takt";

test("flat imports share their compound implementation", () => {
  for (const [name, part] of Object.entries({
    CardBody: T.Card.Body,
    CardHeader: T.Card.Header,
    CardFooter: T.Card.Footer,
    DescriptionItem: T.DescriptionList.Item,
    ListItem: T.List.Item,
    ToolbarSeparator: T.Toolbar.Separator,
    MenuItem: T.Menu.Item,
    MenuSeparator: T.Menu.Separator,
    AccordionItem: T.Accordion.Item,
  })) {
    assert.equal(typeof T[name], "function");
    assert.equal(T[name], part);
  }
});
test("barcodes render locally and invalid values are reported", () => {
  const svg = render(h(T.Barcode, { value: "1234567", format: "ean8" }));
  assert.match(svg, /aria-label="12345670"/);
  assert.match(
    render(h(T.Barcode, { value: "12345671", format: "ean8" })),
    /role="alert"/,
  );
  assert.match(
    render(h(T.Barcode, { value: "Ä", format: "code128" })),
    /role="alert"/,
  );
});
test("message markup keeps emphasis and omits embedded HTML and remote images", () => {
  const text =
    "**Crew** <script>1</script> ![photo](https://example.com/image.jpg)";
  for (const component of [T.Markdown, T.MarkdownInline]) {
    const html = render(h(component, { text }));
    assert.match(html, /<strong>Crew<\/strong>/);
    assert.doesNotMatch(html, /<script|<img|example\.com/);
  }
});
test("briefing and chart rows show missing values and numeric zeroes", () => {
  const briefing = render(
    h(T.DailyBriefing, {
      text: "Next visit",
      figures: [
        { label: "Crew", value: "" },
        { label: "Jobs", value: "0" },
      ],
    }),
  );
  assert.match(briefing, /Crew<\/span>—/);
  assert.match(briefing, /Jobs<\/span>0/);
  for (const component of [T.ChartTooltipContent, T.FunnelChart]) {
    const html = render(
      h(component, {
        title: "Work",
        items: [{ label: "Open", value: 0 }],
      }),
    );
    assert.match(html, /Open<\/span>(?:<b>)?0</);
  }
});
test("charts follow theme series unless the caller overrides the color", () => {
  const html = render(
    h(T.ChartLegend, {
      items: [
        { label: "Survey", value: 2 },
        { label: "Service", value: 3 },
        { label: "Other", value: 4, color: "rebeccapurple" },
      ],
    }),
  );
  assert.match(html, /--tk-chart-1/);
  assert.match(html, /--tk-chart-2/);
  assert.match(html, /rebeccapurple/);
});
