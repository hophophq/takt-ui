import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  ActionTile,
  ActionTileLink,
  ActivityLog,
  AgentStatus,
  AskButton,
  BookingScheduler,
  BrandIcon,
  Button,
  CallControl,
  CheckAnswerControl,
  Checklist,
  CostBreakdown,
  DayStrip,
  EventLog,
  FieldSet,
  FileGrid,
  FileList,
  FormSection,
  Icon,
  IconButton,
  InspectionChecklist,
  MeasurementGrid,
  ProgressRing,
  ResourceGantt,
  ResourceTimeline,
  SaveStatus,
  SegmentedControl,
  Timeline,
} from "@hophop-ai/takt";
const noop = () => {};

test("day strips clip visits, reuse lanes and keep full clock labels", () => {
  const events = Object.freeze([
    { id: "late", title: "Late", start: 17, end: 18 },
    { id: "b", title: "Visit", start: 9.25, end: 11 },
    { id: "a", title: "Early", start: 8, end: 10 },
    { id: "c", title: "Adjacent", start: 10, end: 11 },
    { id: "d", title: "Outside", start: 7, end: 8.5 },
    { id: "e", title: "Invalid", start: NaN, end: 10 },
    { id: "f", title: "Empty", start: 10, end: 10 },
  ]);
  for (const compact of [true, false]) {
    const markup = render(
      h(DayStrip, { events, compact, start: 8.5, end: 17.5 }),
    );
    assert.match(
      markup,
      /Early 08:00–10:00.*Visit 09:15–11:00.*Adjacent 10:00–11:00.*Late 17:00–18:00/,
    );
    assert.doesNotMatch(markup, /Outside|Invalid|Empty/);
    assert.ok(markup.includes("height:" + (compact ? 52 : 84) + "px"));
    assert.equal(markup.split(compact ? "top:1px" : "top:2px").length - 1, 3);
    assert.match(markup, /left:0%/);
    assert.match(markup, /width:5\.55/);
  }
  assert.equal(render(h(DayStrip, { events, start: 8, end: 8 })), "");
  assert.equal(render(h(DayStrip, { events, start: NaN })), "");
  assert.match(render(h(DayStrip, { events: [] })), /height:42px/);
});

test("timeline badges count only the events in their own period", () => {
  const now = new Date(2027, 1, 3, 10);
  const items = [
    { id: "a", at: new Date(2027, 1, 2, 15), title: "Packed" },
    { id: "b", at: new Date(2027, 1, 3, 8), title: "Collected" },
    { id: "c", at: now, title: "In transit" },
  ];
  const html = render(h(Timeline, { items, now }));
  assert.match(
    html,
    /Today <span>2<\/span>.*In transit.*Collected.*Yesterday <span>1<\/span>.*Packed/,
  );
  assert.doesNotMatch(
    render(h(Timeline, { items, now, grouped: false })),
    /<summary/,
  );
});

test("task and inspection rows share a single progress bar without the count pill", () => {
  const cable = { id: "cable", label: "Cable" };
  const mixed = render(
    h(Checklist, {
      items: [
        { id: "photos", label: "Photos" },
        {
          ...cable,
          control: h(CheckAnswerControl, {
            label: cable.label,
            value: "ok",
            onChange: noop,
          }),
        },
      ],
      value: ["cable"],
      onChange: noop,
    }),
  );
  assert.equal((mixed.match(/type="checkbox"/g) ?? []).length, 1);
  assert.match(mixed, /aria-valuemax="2"/);
  const inspection = render(
    h(InspectionChecklist, {
      items: [cable],
      value: { cable: "defect" },
      onChange: noop,
    }),
  );
  for (const html of [mixed, inspection]) {
    assert.equal((html.match(/role="progressbar"/g) ?? []).length, 1);
    assert.match(html, /aria-valuenow="1"/);
    assert.match(html, /role="radiogroup"/);
    assert.doesNotMatch(html, /tk-progress-pill|Completed/);
  }
});

test("stepped rings count completed steps and retain continuous percentage mode", () => {
  const ring = render(
    h(ProgressRing, {
      label: "Delivery",
      steps: 5,
      value: 4,
      tone: "success",
      icon: "van",
    }),
  );
  assert.match(ring, /aria-valuetext="4 of 5 steps"/);
  assert.equal((ring.match(/stroke="var\(--tk-success\)"/g) ?? []).length, 4);
  assert.equal((ring.match(/stroke="var\(--tk-line\)"/g) ?? []).length, 1);
  assert.doesNotMatch(ring, /<text/);
  assert.match(render(h(ProgressRing, { steps: 5, value: 10 })), />5\/5</);
  assert.match(render(h(ProgressRing, { steps: 5, value: -1 })), />0\/5</);
  assert.match(render(h(ProgressRing, { value: 68 })), />68%</);
});

test("booking availability handles gaps, unordered days and an empty schedule", () => {
  const props = { value: { date: "2027-08-31" }, onChange: noop };
  const booking = render(
    h(BookingScheduler, {
      ...props,
      days: [
        { date: "2027-09-01", slots: ["11:00"] },
        { date: "2027-08-31", slots: ["09:00"] },
        { date: "2027-08-30", slots: [] },
      ],
    }),
  );
  assert.match(booking, /Available times on Tuesday,? 31 August/);
  assert.match(booking, /data-day="2027-08-30"[^>]+aria-disabled="true"/);
  assert.match(booking, />09:00</);
  assert.doesNotMatch(booking, />11:00</);
  assert.match(
    render(h(BookingScheduler, { ...props, days: [] })),
    /No times available/,
  );
});

test("costs use the combined margin and omit percentages for zero prices", () => {
  const costs = render(
    h(CostBreakdown, {
      rows: [
        { label: "Parts", costCents: 6000, priceCents: 7500 },
        { label: "Labor", costCents: 9500, priceCents: 16000 },
      ],
    }),
  );
  assert.match(costs, /<th scope="col">Margin<\/th>/);
  assert.match(costs, /20\.0%.*40\.6%.*<tfoot>.*34\.0%.*Margin €80\.00/);
  const loss = render(
    h(CostBreakdown, {
      rows: [
        { label: "Travel", costCents: 500, priceCents: 0 },
        { label: "Service", costCents: 1500, priceCents: 1000 },
      ],
    }),
  );
  assert.match(loss, /Travel.*—.*Service.*-50\.0%.*-100\.0%/);
  assert.doesNotMatch(loss, /NaN|Infinity/);
});

test("measurement tables preserve row labels and reading limits", () => {
  const grid = render(
    h(MeasurementGrid, {
      columns: [{ label: "Reading", min: 5, max: 10 }],
      rows: [
        { label: "A", values: [7] },
        { label: "B", values: [12] },
      ],
      onChange: noop,
    }),
  );
  assert.match(grid, /<table aria-label="Measurements"/);
  assert.match(
    grid,
    /aria-label="A Reading".*>Pass<.*aria-label="B Reading".*Outside range.*>Fail</,
  );
});

test("fixed layouts and icons render through their base controls", () => {
  for (const items of [
    [],
    [{ id: "a", name: "Site plan", href: "/plan.pdf" }],
  ]) {
    const files = { items, onRemove: noop };
    assert.equal(
      render(h(FileGrid, files)),
      render(h(FileList, { ...files, layout: "grid" })),
    );
  }
  const schedule = {
    resources: [{ id: "a", label: "Team A" }],
    events: [{ id: "b", resourceId: "a", start: 9, end: 11, title: "Visit" }],
    onSelect: noop,
  };
  for (const options of [schedule, { ...schedule, start: 6, end: 22 }]) {
    assert.equal(
      render(h(ResourceGantt, options)),
      render(h(ResourceTimeline, { ...options, compact: true })),
    );
  }
  for (const icon of [
    { name: "tray" },
    { name: "tray", size: 24, label: "Inbox" },
  ]) {
    assert.equal(render(h(BrandIcon, icon)), render(h(Icon, icon)));
  }
});

test("button helpers preserve names, disabled state and pressed semantics", () => {
  for (const disabled of [true, false]) {
    assert.equal(
      render(h(AskButton, { onClick: noop, disabled })),
      render(h(Button, { onClick: noop, disabled, icon: "sparkles" }, "Ask")),
    );
    const props = {
      icon: "microphone",
      label: "Microphone",
      disabled,
      onClick: noop,
    };
    for (const pressed of [false, true, undefined]) {
      for (const danger of [false, true]) {
        assert.equal(
          render(h(CallControl, { ...props, pressed, danger })),
          render(
            h(IconButton, {
              ...props,
              "aria-pressed": pressed,
              variant: danger ? "danger" : "secondary",
              size: "lg",
            }),
          ),
        );
      }
    }
  }
});

test("inspection choices include an unanswered state and share radio semantics", () => {
  const items = [
    { value: "ok", label: "OK" },
    { value: "defect", label: "Defect" },
    { value: "na", label: "N/A" },
  ];
  for (const value of [null, "ok", "defect", "na"]) {
    const result = render(
      h(CheckAnswerControl, { label: "Casing", value, onChange: noop }),
    );
    assert.equal(
      result,
      render(
        h(SegmentedControl, {
          "aria-label": "Casing",
          items,
          value: value ?? "",
          onChange: noop,
        }),
      ),
    );
    assert.equal(
      (result.match(/aria-checked="true"/g) ?? []).length,
      value ? 1 : 0,
    );
  }
});

test("a form section delegates layout and accessibility to FieldSet", () => {
  const props = {
    disabled: true,
    description: "Select photos",
    className: "attachments",
  };
  const children = h("input");
  for (const columns of [1, 2]) {
    const markup = render(
      h(FieldSet, { ...props, columns, legend: "Files" }, children),
    );
    assert.equal(
      markup,
      render(h(FormSection, { ...props, columns, title: "Files" }, children)),
    );
    assert.match(
      markup,
      /disabled="" aria-describedby="([^"]+)".*id="\1">Select photos/,
    );
  }
  const plain = render(h(FieldSet, { legend: "Files" }, children));
  assert.match(plain, /tk-field-set/);
  assert.doesNotMatch(plain, /disabled|aria-describedby|data-columns/);
});

test("shared tile visuals keep action and navigation distinct", () => {
  const action = render(
    h(ActionTile, { icon: "map", disabled: true }, "Route"),
  );
  const link = render(
    h(ActionTileLink, { icon: "map", href: "/route", external: true }, "Route"),
  );
  assert.match(action, /^<button[^>]*disabled/);
  assert.match(link, /^<a [^>]*href="\/route"[^>]*rel="noopener noreferrer"/);
  assert.doesNotMatch(link, /<button/);
  for (const tile of [action, link])
    assert.match(tile, /<svg .*width="20".*<span>Route<\/span>/);
});

test("log rows preserve per-log ordering, colors and retry rules", () => {
  const items = [
    { id: "1", at: "08:00", title: "Old", state: "failed", onRetry: noop },
    { id: "2", at: "09:00", title: "New", state: "succeeded", onRetry: noop },
  ];
  const events = render(h(EventLog, { items }));
  const activity = render(
    h(ActivityLog, {
      items: items.map((i) => ({
        ...i,
        text: i.title,
        status: i.state === "failed" ? "failed" : "done",
      })),
    }),
  );
  assert.match(events, /New.*>OK<.*Old.*failed.*Retry/);
  assert.match(activity, /Old.*failed.*Retry.*New.*done/);
  assert.equal(items[0].id, "1");
  assert.match(render(h(EventLog, { items: [] })), /No events/);
  for (const html of [events, activity])
    assert.equal((html.match(/Retry/g) ?? []).length, 1);
});

test("shared status line keeps state-specific announcements and retry actions", () => {
  assert.match(
    render(h(SaveStatus, { state: "saving" })),
    /role="status".*width="12".*Saving/,
  );
  assert.match(
    render(h(AgentStatus, { state: "working" })),
    /role="status".*width="16".*working/,
  );
  assert.match(
    render(h(SaveStatus, { state: "failed", onRetry: noop })),
    /tk-status-dot.*Save failed.*Retry/,
  );
});
