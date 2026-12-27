import test from "node:test";
import assert from "node:assert/strict";
import { createElement as h } from "react";
import { renderToStaticMarkup as render } from "react-dom/server";
import {
  AppShell,
  Page,
  FolderNav,
  Stat,
  ResizablePanel,
  Tabs,
  FilterMenu,
  FilterChip,
  FilterChips,
  SearchToggle,
  InlineEdit,
  ConfirmDialog,
  FlowLayout,
  FlowHeader,
  FlowActions,
  WorkingState,
} from "@hophop-ai/takt";

const noop = () => {};
const items = [
  { id: "jobs", label: "All jobs", count: 0, href: "/jobs" },
  { id: "crew", label: "Team", count: 2 },
  { id: "cost", label: "Costs", disabled: true, href: "/costs" },
];
const folder = {
  id: "work",
  label: "Work",
  items: ["crew", "obsolete", "jobs"],
};

test("FolderNav reconciles saved layouts with current destinations and preserves zero counts", () => {
  const html = render(
    h(FolderNav, {
      items,
      activeId: "jobs",
      layout: [folder, "crew", "missing"],
    }),
  );
  assert.match(html, /Work.*Team.*All jobs.*>0<.*Costs/);
  assert.equal(html.match(/Team/g).length, 1);
  assert.match(html, /href="\/jobs"[^>]*aria-current="page"/);
  assert.doesNotMatch(html, /obsolete|missing|href="\/costs"/);
  assert.match(html, /disabled=""/);
  const closed = render(
    h(FolderNav, { items, defaultLayout: [{ ...folder, collapsed: true }] }),
  );
  assert.match(closed, /aria-expanded="false".*Work.*>2<.*Costs/);
  assert.doesNotMatch(closed, /All jobs|Team/);
});

test("AppShell connects the mobile toggle to navigation, and Stat links to the underlying records", () => {
  const html = render(
    h(
      AppShell,
      { sidebar: h(FolderNav, { items }), header: "Dispatch" },
      h(
        Page,
        { width: "wide" },
        h(Stat, { label: "Open jobs", value: 0, href: "/open", tone: "info" }),
      ),
    ),
  );
  const target = html.match(/aria-controls="([^"]+)"/)[1];
  assert.ok(html.includes('id="' + target + '"'));
  assert.match(html, /aria-expanded="false"/);
  assert.match(
    html,
    /data-width="wide".*href="\/open".*data-tone="info".*Open jobs.*<strong>0<\/strong>/,
  );
});

test("ResizablePanel constrains its initial width and labels the details pane", () => {
  const html = render(
    h(
      ResizablePanel,
      {
        panel: "WO-24",
        label: "Selected job",
        defaultWidth: 9999,
        maxWidth: 600,
      },
      "Jobs",
    ),
  );
  assert.match(html, /role="separator".*aria-valuenow="600"/);
  assert.match(html, /<aside[^>]*aria-label="Selected job".*WO-24/);
});

test("Vertical tabs keep the current panel and include zero in the trigger", () => {
  const html = render(
    h(
      Tabs,
      {
        orientation: "vertical",
        defaultValue: "jobs",
        activationMode: "manual",
      },
      h(
        Tabs.List,
        { "aria-label": "Views" },
        h(Tabs.Trigger, { icon: "briefcase", count: 0, value: "jobs" }, "Jobs"),
      ),
      h(Tabs.Content, { value: "jobs" }, "Nothing scheduled"),
    ),
  );
  assert.match(html, /aria-orientation="vertical"/);
  assert.match(
    html,
    /aria-selected="true".*<svg.*Jobs.*>0<.*Nothing scheduled/,
  );
});

test("Filter controls count active fields, resolve labels and omit an empty bar", () => {
  const crew = {
    id: "crew",
    label: "Crew",
    options: [
      { label: "North", value: "n" },
      { label: "East", value: "e" },
    ],
    value: [],
    onChange: noop,
  };
  assert.equal(render(h(FilterChips, { fields: [crew], onClear: noop })), "");
  assert.match(render(h(FilterMenu, { fields: [] })), /disabled=""/);
  const fields = [
    { ...crew, value: ["n", "e"] },
    { ...crew, id: "other", label: "Other" },
  ];
  assert.match(render(h(FilterMenu, { fields })), /Filter \(1 active\)/);
  const html = render(
    h(
      FilterChips,
      { fields, onClear: noop },
      h(FilterChip, { label: "Today", onRemove: noop }),
    ),
  );
  assert.match(
    html,
    /Edit Crew, North, East.*Remove Crew.*Remove Today.*Reset/,
  );
  assert.doesNotMatch(html, /Other/);
  assert.match(
    render(h(SearchToggle, { value: "pump", onChange: noop })),
    /data-expanded="true".*value="pump".*Clear search/,
  );
});

test("Read-only inline edits display the option label and confirmations start closed", () => {
  const html = render(
    h(InlineEdit, {
      "aria-label": "Assigned team",
      value: "w",
      options: [{ value: "w", label: "West" }],
      disabled: true,
      onSave: noop,
    }),
  );
  assert.match(html, /aria-label="Assigned team".*disabled="".*West/);
  const prompt = render(
    h(ConfirmDialog, {
      trigger: h("button", null, "Archive"),
      title: "Confirm archive?",
      onConfirm: noop,
    }),
  );
  assert.match(prompt, /aria-expanded="false".*Archive/);
  assert.doesNotMatch(prompt, /Confirm archive/);
});

test("Embedded flows preserve step order and use a non-submitting back action", () => {
  const html = render(
    h(
      FlowLayout,
      {
        embedded: true,
        asidePlacement: "start",
        aside: "Help",
        progress: "2 of 3",
      },
      h(FlowHeader, { title: "Review", description: "Check the address." }),
      h(FlowActions, { onBack: noop }, "Next"),
    ),
  );
  assert.match(
    html,
    /data-embedded="true".*Help.*2 of 3.*<h1>Review<\/h1>.*type="button".*Back.*Next/,
  );
});

test("WorkingState only announces progress while the host is waiting", () => {
  const props = { title: "Sync", steps: ["First step", "Next step"] };
  assert.match(render(h(WorkingState, props)), /role="status".*First step/);
  const failed = render(
    h(WorkingState, {
      ...props,
      status: "failed",
      message: "Offline",
      action: "Retry",
    }),
  );
  assert.match(failed, /role="alert".*Offline.*Retry/);
  assert.doesNotMatch(failed, /First step/);
  assert.match(
    render(h(WorkingState, { ...props, status: "done", message: "Uploaded" })),
    /role="status".*Uploaded/,
  );
});

test("an explicit mobile destination bar replaces the toggle and shares the page", () => {
  const html = render(
    h(
      AppShell,
      { sidebar: "Desktop routes", mobileNav: h("nav", null, "Phone routes") },
      "Edit job",
    ),
  );
  assert.match(html, /data-mobile-nav="true"/);
  assert.doesNotMatch(html, /aria-expanded|aria-controls/);
  assert.match(html, /Desktop routes.*Edit job.*Phone routes/);
  assert.equal(html.match(/Edit job/g).length, 1);
});
