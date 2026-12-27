import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  Table,
  Menu,
  SelectionBar,
  Progress,
  Spinner,
  Tree,
  Kbd,
  Shortcut,
  StatusDot,
  CountBadge,
  IconButton,
  Textarea,
  ProposedChange,
} from "@hophop-ai/takt";

test("table parts preserve native headings, spans, selected rows and controlled actions", () => {
  const noop = () => {};
  const html = render(
    h(
      Table,
      {
        "aria-label": "Quotes",
        stickyHeader: true,
        layout: "fixed",
        maxHeight: 252,
        minWidth: 650,
      },
      h(Table.Caption, null, "Open quotes"),
      h(
        Table.Header,
        null,
        h(
          Table.Row,
          null,
          h(Table.CheckHead, {
            label: "All",
            checked: "indeterminate",
            onCheckedChange: noop,
          }),
          h(
            Table.Head,
            { width: 200 },
            "Project",
            h(Table.ResizeHandle, {
              width: 200,
              min: 120,
              max: 320,
              label: "Project width",
              onWidthChange: noop,
            }),
          ),
          h(
            Table.Head,
            { sort: "ascending", align: "end", onSort: noop },
            "Amount",
          ),
        ),
      ),
      h(
        Table.Body,
        null,
        h(
          Table.Row,
          { selected: true },
          h(Table.CheckCell, {
            label: "Select kitchen",
            checked: true,
            onCheckedChange: noop,
          }),
          h(Table.Head, { scope: "row" }, "Kitchen"),
          h(
            Table.Cell,
            { sticky: "right", offset: 20, align: "end", truncate: true },
            "€400",
          ),
        ),
      ),
      h(
        Table.Footer,
        null,
        h("tr", null, h("td", { colSpan: 3 }, "1 selected")),
      ),
    ),
  );
  for (const pattern of [
    /max-height:252px/,
    /min-width:650px/,
    /<caption>Open quotes/,
    /<thead>/,
    /<th scope="row">Kitchen/,
    /aria-sort="ascending"/,
    /<button type="button" class="tk-sort"/,
    /role="separator"/,
    /aria-valuenow="200"/,
    /aria-valuemin="120"/,
    /aria-valuemax="320"/,
    /<tr data-selected="true">/,
    /aria-label="Select kitchen" checked/,
    /data-sticky="right"/,
    /right:20px/,
    /<tfoot><tr><td colSpan="3"/i,
  ])
    assert.match(html, pattern);
});
test("progress distinguishes unavailable values, overruns and pending work", () => {
  const html = render(
    h(Progress, {
      label: "Budget",
      segments: [{ value: 65 }, { value: 60, tone: "success" }],
    }),
  );
  assert.match(html, /aria-valuenow="100"/);
  assert.match(html, /aria-valuetext="125 of 100"/);
  assert.match(html, /data-tone="danger" style="width:20%"/);
  assert.doesNotMatch(
    render(h(Progress, { indeterminate: true, label: "Loading" })),
    /aria-valuenow/,
  );
  assert.match(
    render(h(Progress, { value: NaN, max: -1 })),
    /aria-valuenow="0"/,
  );
  assert.match(render(h(Spinner, { label: "Saving" })), /role="status"/);
  assert.match(render(h(Spinner)), /aria-hidden="true"/);
});
test("spinner dots preserve sizing and announce only a supplied label", () => {
  assert.match(render(h(Spinner)), /data-variant="ring"/);
  for (const [size, pixels] of Object.entries({
    xs: 12,
    sm: 14,
    md: 16,
    lg: 20,
    xl: 32,
  })) {
    const dots = render(h(Spinner, { variant: "dots", size, label: "Saving" }));
    assert.match(dots, /data-variant="dots"/);
    assert.match(dots, /role="status" aria-label="Saving"/);
    assert.ok(dots.includes(`width="${pixels}" height="${pixels}"`));
    assert.equal(dots.match(/<circle/g).length, 3);
  }
  assert.match(render(h(Spinner, { variant: "dots" })), /aria-hidden="true"/);
});
test("tree supports nested open branches, decorative icons and selected leaves", () => {
  const tree = render(
    h(Tree, {
      items: [
        {
          id: "site",
          label: "Site",
          defaultOpen: true,
          icon: "folder",
          children: [
            {
              id: "plans",
              label: "Plans",
              children: [{ id: "file", label: "Roof", icon: "document" }],
            },
          ],
        },
      ],
      value: "file",
      onSelect: () => {},
    }),
  );
  assert.equal(tree.match(/<details/g).length, 2);
  assert.equal(tree.match(/<details open=""/g).length, 1);
  assert.equal(tree.match(/<svg [^>]*aria-hidden="true"/g).length, 4);
  assert.match(tree, /<button [^>]*aria-current="true"/);
  assert.match(tree, />Roof</);
});
test("icons and notes have names, decorative dots are hidden and shortcuts use native keys", () => {
  assert.match(
    render(h(IconButton, { icon: "svg", label: "Add note", tooltip: false })),
    /aria-label="Add note"/,
  );
  assert.match(
    render(h(Textarea, { "aria-label": "Notes", invalid: true })),
    /aria-invalid="true"/,
  );
  assert.match(render(h(StatusDot, { hue: "green" })), /aria-hidden="true"/);
  assert.match(render(h(CountBadge, null, 3)), /data-tone="neutral">3/);
  assert.match(render(h(Kbd, null, "Enter")), /^<kbd/);
  assert.equal(
    render(h(Shortcut, { keys: ["Ctrl", "K"] })).match(/<kbd/g).length,
    2,
  );
});
test("proposal feedback has a retry state and removes actions after review", () => {
  const proposal = (status) =>
    render(
      h(ProposedChange, {
        title: "Change visit",
        fields: [{ label: "Time", before: "9", value: "10" }],
        status,
        onApply: () => {},
        onDismiss: () => {},
      }),
    );
  assert.match(proposal("open"), /<del>9<\/del>.*<ins>10<\/ins>/);
  assert.match(proposal("applying"), /aria-busy="true"/);
  assert.match(proposal("failed"), /role="alert"/);
  for (const status of ["applied", "dismissed", "expired"])
    assert.doesNotMatch(proposal(status), /<button/);
});

test("Table.Actions renders a named pinned action with room for a direct control", () => {
  const html = render(
    h(
      Table,
      { "aria-label": "Tasks" },
      h(
        Table.Body,
        null,
        h(
          Table.Row,
          null,
          h(
            Table.Actions,
            {
              label: "Actions for task 32",
              quickActions: h("button", null, "Approve"),
              disabled: true,
            },
            h(Menu.Item, null, "Archive"),
          ),
        ),
      ),
    ),
  );
  assert.match(
    html,
    /<td[^>]*data-sticky="right".*Approve.*aria-label="Actions for task 32"/,
  );
  assert.match(html, /aria-haspopup="menu"/);
  assert.match(html, /disabled=""/);
  assert.doesNotMatch(html, /Archive|tk-selection-bar/);
});

test("SelectionBar only shows actionable selections and offers the larger scope once", () => {
  const props = {
    count: 0,
    onClear: () => {},
    selectAll: { count: 5, onSelect: () => {} },
    more: h(Menu.Item, null, "Export"),
  };
  assert.equal(render(h(SelectionBar, props)), "");
  const html = render(h(SelectionBar, { ...props, count: 3 }, "Assign"));
  assert.match(
    html,
    /role="toolbar".*Clear selection, 3 selected.*Select all 5.*Assign.*More/,
  );
  assert.doesNotMatch(
    render(h(SelectionBar, { ...props, count: 5 })),
    /Select all 5/,
  );
});

test("Table.useSelection separates the visible rows from the complete selection", () => {
  let selection;
  function Screen({ rowIds, selectedIds }) {
    selection = Table.useSelection({
      rowIds,
      selectedIds,
      onSelectionChange: (ids) => {
        selected = ids;
      },
    });
    return h(
      Table,
      {
        "aria-label": "Tasks",
        bulkActions: { count: selection.count, onClear: selection.clear },
      },
      h(Table.Body, null),
    );
  }
  let selected = [];
  const draw = (rowIds, selectedIds) =>
    render(h(Screen, { rowIds, selectedIds }));
  const html = draw([1, 2, 3], [2, 4, 4]);
  assert.match(html, /<\/table>.*role="toolbar".*2 selected/);
  assert.equal(selection.head.checked, "indeterminate");
  assert.equal(selection.cell(5).disabled, true);
  selection.cell(5).onCheckedChange(true);
  assert.deepEqual(selected, []);
  selection.head.onCheckedChange(true);
  assert.deepEqual(selected, [2, 4, 1, 3]);
  draw([3, 1, 2], selected);
  assert.equal(selection.head.checked, true);
  selection.head.onCheckedChange(false);
  assert.deepEqual(selected, [4]);
  draw([], selected);
  assert.equal(selection.head.disabled, true);
  assert.equal(selection.head.checked, false);
  selection.clear();
  assert.deepEqual(selected, []);
  draw([0, 5, 8, 7], []);
  selection.cell(0).onCheckedChange(true);
  selection.cell(8).onRangeChange(true);
  assert.deepEqual(selected, [0, 5, 8]);
});
