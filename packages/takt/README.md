# @hophop-ai/takt

React 19 component library for field service and operations software. MIT licensed.

```sh
npm install @hophop-ai/takt
```

Import the [stylesheet](#fonts) once at your app root and wrap your components in `<div className="takt">`. The [installation guide](https://www.takt-ui.dev/installation/) covers setup in a React 19 project.

Use the root import for the complete library. Section imports expose the same functions, types and styling. Choose `/core` for general controls, `/specialized` for tools such as charts and editors, `/blocks` for workflow compositions, `/layouts` for page structures and `/examples` for complete demonstrations.

```tsx
import { Button } from "@hophop-ai/takt/core";
import { SignaturePad } from "@hophop-ai/takt/specialized";
import { DataTable } from "@hophop-ai/takt/blocks";
import { AppShell } from "@hophop-ai/takt/layouts";
import { DevicePreview } from "@hophop-ai/takt/examples";
```

```tsx
import { Menu, SplitButton } from "@hophop-ai/takt";
import "@hophop-ai/takt/styles.css";

export function TaskActions({
  save,
  duplicate,
}: {
  save: () => void;
  duplicate: () => void;
}) {
  return (
    <div className="takt">
      <SplitButton
        onClick={save}
        label="More actions"
        menu={<Menu.Item onSelect={duplicate}>Duplicate</Menu.Item>}
      >
        Save
      </SplitButton>
    </div>
  );
}
```

Add `data-scheme="dark"` to the same wrapper for dark mode. Use `--tk-ink-2` for field labels, `--tk-link` for links and `--tk-accent` for active text on `--tk-accent-soft`. If you override a primary button background, use `--tk-accent-fill` and `--tk-accent-fill-hover` with `--tk-on-accent`.

## Choosing a component

Use `Button` for labelled actions such as `<Button icon="sparkles">Ask</Button>`. Use `IconButton` for an icon with a required label and tooltip, `CopyButton` for clipboard feedback, `ButtonGroup` for adjacent actions and `SplitButton` for a primary action with a menu.

Use `FileList layout="grid"` or `ResourceTimeline compact` to switch an existing view between layouts. `FileGrid` and `ResourceGantt` fix those options. `BrandIcon` accepts a subset of `Icon` props. `CallControl` and `CheckAnswerControl` adapt icon actions and segmented choices to call and inspection state. Existing imports remain valid.

Use `FieldSet` for a shared legend and description. Set `disabled` to disable the controls together. Set `columns` to 1 or 2 for the section layout. `FormSection` supplies the same layout with a `title` and defaults to one column.

## Scheduling jobs

[ResourceTimeline](https://www.takt-ui.dev/components/resource-timeline/) and DayStrip show a single day. Supply decimal hours in the same local time zone for the range and each job. For example, 8.5 is 08:30 and 9.25 is 09:15. Use unique IDs and an end after the start. Split overnight work at midnight.

The timeline clips jobs at the visible boundaries and keeps their full time range in the accessible name. Simultaneous jobs get separate lanes. Jobs that meet at the same time share a lane. Lanes are 42px tall, or 26px with `compact` or ResourceGantt.

Pass `onSelect` to make each job a button. Use Tab to reach it, then Enter or Space to select it. With `onAssign`, open the crew’s Move menu, choose the job and destination with the arrow keys, and press Enter. Escape closes the menu. Your app checks conflicts, saves the new assignment and supplies updated events. Keep the original assignment on failure and explain how to retry.

## Fonts

Import `@hophop-ai/takt/styles.css` once. It includes the same variable Inter as the website, scoped to `.takt` under the name `"Takt Inter"`. Your bundler serves a single local WOFF2 file for weights 100–900. With plain esbuild, set `loader: { ".woff2": "file" }`. The package includes the SIL Open Font License in `dist/fonts/Inter-LICENSE.txt`.

If your app manages fonts, replace that import with `import "@hophop-ai/takt/styles-no-fonts.css";`. This entry has the same controls and tokens without any font assets. Use your existing `--font-inter` variable or set it on the wrapper. This example selects the system font.

```css
.takt {
  --font-inter: system-ui;
}
```

## Icons

```tsx
import { Icon, type IconName } from "@hophop-ai/takt";

const charger: IconName = "wallbox";
const symbol = <Icon name={charger} size={24} label="EV charger" />;
```

Icons inherit the text color and default to 16 pixels. Omit `label` for decorative icons next to text. Give icon-only buttons an accessible name on the button. Use `Icon.names` to enumerate the 188 drawings and `Icon.aliases` to look up the 40 mobile aliases.

Icon props such as `icon` on Button, IconButton and Callout take an icon name, for example `<Button icon="plus">Add</Button>`. Pass a component only for a mark Takt doesn't draw, such as a partner logo. It receives `size` and `aria-hidden`.

Browser bundlers that honor the package browser mapping and support dynamic import splitting load brand drawings by initial as needed. Common controls such as plus and checkmark are synchronous. Keep emitted chunks alongside the app. A single-file build includes all sheets. Node renders the full SVG synchronously.

## Fleet and equipment

Use Vehicle for a van, car, pickup, box truck, forklift, excavator or bulldozer. All markers share the same top-down view and paint, size, heading and accessible label props. The host owns the position and heading.

```tsx
<Vehicle type="forklift" color="orange" size={64} label="Warehouse forklift" />
<Vehicle type="excavator" color="#e8b44a" heading={270} label="Site excavator" />
```

Import `Vehicle` from `@hophop-ai/takt`. Omitting `type` still draws the van. In the [Vehicle playground](https://www.takt-ui.dev/components/vehicle/), change the type, size and heading, or choose Fleet to compare all seven silhouettes.

## Choosing a control

- Button defaults to secondary at 28 px (`sm`). Set `variant="primary"` for the main action. Sizes range from `xs` to `lg`. The legacy `base` size maps to `md` (32 px) and `destructive` maps to `danger`.
- Use ButtonGroup for related actions. Give each icon-only button an accessible name. Buttons default to `type="button"`. Set `type="submit"` explicitly in a form.
- Use Menu for actions. The menu uses Radix primitives. Its content inherits the local theme. If an ancestor clips the menu, pass a DOM container within a Takt scope to Menu.Content.
- Use Select for a single form choice, Checkbox for inclusion and Switch for an immediate setting. Input and Select take a visible label and optional hint or error. Both `options` and JSX `<option>` or `<optgroup>` children open the Takt picker. Use `options` for icons, hints and descriptions. Search appears above eight choices unless overridden with `searchable`. Set `name` to include the value in form submissions. The visible control is a button that opens a listbox.
- Avatar defaults to 24 px and shows up to two initials when a photo is missing. Use `colorful` to derive a solid color from the name. AvatarGroup takes `people` or Avatar children. The count takes the last slot when the group exceeds its default limit of three. Use Tag for a text status.
- The original Badge, DropdownMenu and Separator imports alias Tag, Menu and Divider.

The [component reference](ai/component-registry.md) lists Takt props. Each control also exports its TypeScript props type. Query several controls at once from your app to get the installed signatures, defaults and data shapes. Use a dotted name for a single part and `--help` for the index. Use `Icon.names` to see valid drawings or `--tokens` for CSS variables.

```sh
node node_modules/@hophop-ai/takt/ai/lookup.mjs DataToolbar List.Item FormSection ActionBar MobileNav
```

## Overlays and navigation

- Use Tooltip for brief hints on a focusable child. Give icon buttons a name that works without the hint.
- Use Popover for settings near their trigger. Choose Dialog when the user needs to finish or cancel a task before returning to the page. Put a Button in the trigger’s `render` prop. Provide a title for Dialog.Content and an accessible name for Popover.Content. Both support `open`, `defaultOpen` and `onOpenChange` on their roots.
- Place one Toast.Provider inside the Takt wrapper and render notifications beneath it. Use a short title and optional description. F8 moves focus to the notification area.
- Match Tabs.Trigger and Tabs.Content by value. Give Tabs.List a label. Choose manual activation when panels take time to load.
- Use [Tree](https://www.takt-ui.dev/components/tree/) for nested folders. Give each node an ID and label. Add an optional `icon` and set `defaultOpen` on branches that should start expanded. Store the selected leaf ID in `value` and update it through `onSelect`.

In a React Server Components app, compose the interactive parts in a client component. Keep portal containers within the themed wrapper.

## Data and layout

Use Stack for layout. A column defaults to `gap="lg"`. For adjacent actions, use `<Stack direction="row" gap="sm" wrap>`. Use ButtonGroup for joined controls. The spacing tokens are scoped to `.takt` and can be overridden on the wrapper.

| Gap | Token            | Default |
| --- | ---------------- | ------- |
| xs  | `--tk-space-xs`  | 4px     |
| sm  | `--tk-space-sm`  | 8px     |
| md  | `--tk-space-md`  | 12px    |
| lg  | `--tk-space-lg`  | 16px    |
| xl  | `--tk-space-xl`  | 24px    |
| 2xl | `--tk-space-2xl` | 32px    |

Mark loading regions with a status or `aria-busy` and use Skeleton inside. Divider defaults to decorative for a plain line. Supply a short string in `label` for a named separator. Set `decorative={false}` for a semantic boundary.

## Building an app screen

Compose AppShell with a FolderNav sidebar and a Page for the current route. Each destination has an `id`, a `label` and either an `href` or an `onClick` callback. Use `defaultLayout` to group destinations by ID. Pass `layout` and `onLayoutChange` to store the folder state yourself.

Share the same controlled fields between the menu and chips. Apply the selected values to your own data or query.

```tsx
import { useState } from "react";
import {
  FilterMenu,
  FilterChips,
  Stack,
  type FilterField,
} from "@hophop-ai/takt";

export function JobFilter() {
  const [crew, setCrew] = useState<string[]>([]);
  const fields: FilterField[] = [
    {
      id: "crew",
      label: "Crew",
      options: [
        { value: "east", label: "East" },
        { value: "west", label: "West" },
      ],
      value: crew,
      onChange: setCrew,
    },
  ];
  return (
    <Stack direction="row" wrap>
      <FilterMenu fields={fields} />
      <FilterChips fields={fields} onClear={() => setCrew([])} />
    </Stack>
  );
}
```

Pass a List as the children of ResizablePanel and the selected record as `panel`. Give the panel a label. Below 560px of available width, both regions stack by default. Drag the divider or use Left, Right, Home and End. Double-click to reset. Set a distinct `storageKey` to remember the width on that device.

InlineEdit saves trimmed text on blur or Enter. Empty input becomes null. For multiline text use Command or Control with Enter. Escape cancels. Reject `onSave` to keep the draft visible with an error. ConfirmDialog also stays open when `onConfirm` rejects. Give users a message they can act on.

For multi-step forms, place Stepper in FlowLayout’s `progress` slot and wrap FlowHeader, fields and FlowActions in a form. Use `embedded` inside a Sheet. Set WorkingState’s `status` from the actual operation. Its progress messages never mark a task complete.

Choose a [list, split view or record page](https://github.com/hophophq/takt-ui/blob/main/skills/takt-design/references/page-patterns.md) based on the task. For a working list with filters, editable records and focus restoration see [JobPages](https://www.takt-ui.dev/lists-and-records/).

## Connected screens

See the [job workspace](https://www.takt-ui.dev/components/data-toolbar/#example) for a complete in-memory example with a shared set of jobs. The API reference lists every [component and prop](ai/component-registry.md).

- Start with SavedViews for named queries. Supply DataToolbar with a query, controlled filters and optional sorting. Its children can include ColumnVisibility. Use the same ordered set of visible IDs to render the header and each row. Mark the identifier as required.
- Give Pagination the matching total, one-based page and pageSize. Apply search, filters and sorting before slicing. Reset the page when criteria or size change.
- KanbanBoard accepts columns and items keyed by columnId. Supply onMove to enable drag and a move menu. The host checks allowed changes and updates the record. Omit onMove for a read-only board.
- RecordHeader combines a title, identifier, status and actions. Use FormSection with two columns for short fields. Pair it with ActionBar at the end of the form. Reject a failed ActivityFeed note submission so the text remains available.
- Use ResizablePanel for tools that stay visible, including on narrow screens where both areas stack. Give each workspace a different storageKey if its panel width should persist.
- Pass `mobileNav={<MobileNav items={items} activeId={activeId} />}` to AppShell and share the same routes with FolderNav in `sidebar`. Below 760px the bar replaces the navigation toggle without remounting the page. Use `sticky={false}` on ActionBar when navigation owns the bottom edge. Mount CommandMenu once per app. Pass hotkey to enable Command or Control + K. Keep a visible trigger for touch. Pass the loader’s AbortSignal through to your search request.

## Tables

Give Table an `aria-label`. It renders a native table in a focusable scroll area. Use native table markup or combine it with the typed parts. The [interactive quotes example](https://www.takt-ui.dev/components/table/#interactive) shows how the pieces fit together.

- Group rows with Table.Header, Table.Body and Table.Footer. Use Table.Head for a column heading or set `scope="row"` for a row heading. Table.Cell accepts native props such as `colSpan`.
- Set `stickyHeader` and `maxHeight` to keep headings visible. Pin matching heading and body cells with `sticky="left"` or `sticky="right"`. Use `offset` in pixels to account for other pinned columns on that side.
- Pass `sort` and `onSort` to Table.Head. Sort the data in the host app. Store selected row IDs separately from the sort order. Use Table.CheckHead with `checked="indeterminate"` for a partial selection and Table.CheckCell for each row.
- For resizing, use `layout="fixed"`, share the column width between Table.Head and Table.ResizeHandle and update it in `onWidthChange`. Drag the handle or use Left and Right for eight-pixel steps, Shift for single pixels and Home or End for the limits.

### Row and bulk actions

Use `Table.Actions` as the last cell and pair it with a right-pinned header. Supply a menu label that includes the row ID. Pass direct controls as `quickActions` and overflow commands as `Menu.Item` children.

Call `Table.useSelection` with the selectable row IDs in display order. The header toggles those IDs and preserves selections outside the page. A normal click sets the range anchor. Shift-click or Shift+Space extends to the current row, even after sorting. Omit unavailable IDs to disable their checkboxes. Clear or disclose selections that filters hide.

```tsx
const selection = Table.useSelection({
  rowIds: rows.map((row) => row.id),
  selectedIds,
  onSelectionChange: setSelectedIds,
});
```

Pass `{...selection.head}` to Table.CheckHead and `{...selection.cell(row.id)}` to Table.CheckCell with accessible labels. Use `selection.isSelected(row.id)` for the row highlight. Give Table a `bulkActions` object with `count: selection.count`, `onClear: selection.clear`, `children` for direct actions and `more` for menu items. SelectionBar also works under a List. It hides at zero, accepts an optional `selectAll` for a larger result set and supports arrow keys, Home, End and Escape. Keep the IDs on failure so people can retry.

## Feedback and review

Use `<Spinner label="Loading visits" />` for an announced loading state. The default ring and [three loading dots](https://www.takt-ui.dev/components/spinner/#loading-dots) share sizes from `xs` through `xl`. Beside visible status text, use `<Spinner variant="dots" />` without a second label. The dots stay still when reduced motion is enabled.

Use Progress with a label and a known value. Set `indeterminate` when the total is unknown. Use `segments` to break down a total and `valueText` to describe the units.

ProposedChange displays a suggested edit. The host app supplies actions and status, handles persistence and reports failures. The [review example](https://www.takt-ui.dev/components/proposed-change/) keeps all changes local.

## Standalone workflows

Use [the catalogue](https://www.takt-ui.dev/components/) for interactive examples. Component data, routing, account access, permissions and persistence belong to the host application.

- Use `DataTable` for local search and sorting. Supply stable row IDs and a plain value for each column. Render custom cells when needed. Use `Table` with `DataToolbar` for server queries. Compose DetailPage with DescriptionList and use MultiSelect to choose field IDs.
- Use `TokenInput` for free-form values, `HuePicker` for a theme-aware status and `PrintColorField` for a literal print color. Save `SignaturePad` strokes and selected files through your own storage. Barcode renders locally.
- Supply local calendar dates, availability and time zones to scheduling components. `MapView` uses positions in percentages over a background you provide. Supply imagery or a renderer for provider views. `SolarPanelMap3D` is a schematic view.
- `Message` supports channel and bubble layouts. `RichTextEditor` edits Markdown. Provide media streams for calls and handle connection requests, file uploads, messaging and assistant decisions in your application.
- Flat imports share the same implementation as compound parts. For example, `CardHeader` is `Card.Header` and `DescriptionItem` is `DescriptionList.Item`. Both names share one reference and demo. The same applies to `CardBody`, `CardFooter`, `ListItem`, `MenuItem`, `MenuSeparator`, `AccordionItem` and `ToolbarSeparator`.
