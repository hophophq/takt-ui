import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  ActionBar,
  ActivityFeed,
  ColumnVisibility,
  CommandMenu,
  DataToolbar,
  FormSection,
  KanbanBoard,
  MobileNav,
  Pagination,
  RecordHeader,
  ResizablePanel,
  SavedViews,
} from "@hophop-ai/takt";
const noop = () => {};

test("Pagination stays bounded for large lists and clamps to the last matching page", () => {
  const paging = (page, total) =>
    render(h(Pagination, { page, pageSize: 10, total, onPageChange: noop }));
  const last = paging(22, 31);
  assert.match(last, /31–31 of 31/);
  assert.match(last, /disabled=""[^>]*aria-label="Next page"/);
  const empty = paging(0, 0);
  assert.match(empty, /0 results/);
  assert.equal(empty.match(/disabled=""/g).length, 3);
  const middle = paging(5400, 120000);
  assert.equal(middle.match(/aria-label="Page /g).length, 5);
  assert.match(middle, /Page 5400" aria-current="page"/);
});
test("Collection controls reflect the host query, counts and column availability", () => {
  const html = render(
    h(
      DataToolbar,
      {
        query: "West",
        onQueryChange: noop,
        filters: [
          {
            id: "status",
            label: "Status",
            options: [{ label: "Ready", value: "ready" }],
            value: ["ready"],
            onChange: noop,
          },
        ],
      },
      h(ColumnVisibility, { columns: [], value: [], onChange: noop }),
    ),
  );
  assert.match(html, /value="West"/);
  assert.match(html, /Edit Status, Ready/);
  assert.match(html, /disabled=""[^>]*>.*Columns/);
  const saved = render(
    h(SavedViews, {
      value: "mine",
      items: [{ id: "mine", label: "Mine", count: 0 }],
      onChange: noop,
      onSave: noop,
    }),
  );
  assert.match(saved, /aria-pressed="true"[^>]*>Mine.*>0<.*Save view/);
});
test("MobileNav uses links, marks the active route and disables inaccessible destinations", () => {
  const html = render(
    h(MobileNav, {
      activeId: "jobs",
      items: [
        {
          id: "jobs",
          icon: "briefcase",
          label: "Jobs",
          href: "/jobs",
          count: 3,
        },
        {
          id: "admin",
          label: "Admin",
          icon: "gear",
          href: "/admin",
          disabled: true,
        },
      ],
    }),
  );
  assert.match(html, /href="\/jobs" aria-current="page".*>3</);
  assert.doesNotMatch(html, /href="\/admin"/);
  assert.match(html, /disabled=""/);
});
test("Record and form sections keep identity, labels and actions accessible", () => {
  const header = render(
    h(RecordHeader, {
      title: "Survey",
      identifier: "WO-3",
      metadata: "Field team",
      status: "Scheduled",
      as: "h2",
      actions: "Edit",
    }),
  );
  assert.match(header, /<h2>.*Survey.*Scheduled.*WO-3.*Field team.*Edit/);
  const fields = render(
    h(
      FormSection,
      {
        title: "Site",
        description: "Visit address",
        columns: 2,
        disabled: true,
      },
      h("input"),
    ),
  );
  assert.match(
    fields,
    /<fieldset[^>]*disabled.*aria-describedby=.*<legend>Site<\/legend>.*Visit address.*data-columns="2"/,
  );
  assert.match(
    render(h(ActionBar, { message: "3 changes", sticky: false }, "Save")),
    /data-sticky="false".*role="status">3 changes.*Save/,
  );
});
test("CommandMenu keeps results out of a closed dialog and matches open options to its combobox", () => {
  const props = {
    items: [{ id: "job", label: "Inspect", group: "Jobs", onSelect: noop }],
    onOpenChange: noop,
  };
  assert.doesNotMatch(
    render(h(CommandMenu, { ...props, open: false })),
    /Inspect/,
  );
  const open = render(h(CommandMenu, { ...props, open: true }));
  assert.match(
    open,
    /role="combobox".*aria-activedescendant="([^"]+)".*id="\1" role="option" aria-selected="true".*Inspect/,
  );
});
test("KanbanBoard groups cards by stable stage IDs and omits movement for locked work", () => {
  const html = render(
    h(KanbanBoard, {
      columns: [
        { id: "todo", label: "Ready" },
        { id: "done", label: "Done" },
      ],
      items: [
        { id: "x", columnId: "todo", title: "Assess" },
        { id: "y", columnId: "todo", title: "Repair", locked: true },
      ],
      onMove: noop,
    }),
  );
  assert.match(html, /Ready.*Move Assess.*Repair.*Done.*No items/);
  assert.doesNotMatch(html, /Move Repair/);
});
test("ActivityFeed is read-only unless a save callback is supplied", () => {
  const empty = render(h(ActivityFeed, { items: [] }));
  assert.match(empty, /No activity yet/);
  assert.doesNotMatch(empty, /textarea/);
  const html = render(
    h(ActivityFeed, {
      items: [{ id: "update", title: "Assigned", at: "2026-03-10T10:00:00Z" }],
      onAddNote: noop,
    }),
  );
  assert.match(html, /textarea.*disabled="".*Add note.*Assigned/);
});
test("ResizablePanel constrains initial size and keeps a keyboard separator between panes", () => {
  const html = render(
    h(
      ResizablePanel,
      {
        label: "Inspector",
        panel: "Tools",
        side: "left",
        defaultWidth: 900,
        maxWidth: 400,
      },
      "Main area",
    ),
  );
  assert.match(html, /Tools.*role="separator".*aria-valuenow="400".*Main area/);
});
