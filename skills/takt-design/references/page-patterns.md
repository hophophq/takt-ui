# Choosing a page

Start with the person’s next decision. Keep routing, queries, selection, authorization and writes in the host app. Use the same names and status labels in each view.

For a searchable queue or editor start with the [screen recipes](../assets/screens.tsx). For a short contextual edit use Sheet with Field and Button. For a guided sequence use FlowLayout, FlowHeader, Stepper and FlowActions. Preserve answers on Back.

## Overview and schedule

Use PageHeader, linked Stat summaries, List and ActivityFeed. Give each summary one decision and a destination. Link Open jobs to the same filtered query used for its count. Show the next visits in time order. Include their local time, customer, crew and status. Put tasks needing attention above historical activity. Leave out decorative charts.

On the schedule, show Calendar and day controls above the agenda. A new job should inherit that day. Resolve a linked job by ID, including after a visit moves. Keep an empty day useful with a create action and a way to return to today.

## List pages

- Lead with a plural title, result count and one primary action. Use DataToolbar above the results. For a collapsible search use SearchToggle with FilterMenu and FilterChips. Give an empty collection a create action and an empty search a reset action. Keep filters on retry.
- Use List.Item for variable text and a status. Use Table for fields people compare down a column. Make the identifier a link and keep the checkbox and menu independent. Keep actions available on touch and keyboard.
- Call `Table.useSelection({ rowIds, selectedIds, onSelectionChange })` with stable string or numeric IDs in display order. Omit disabled IDs from rowIds. Spread `selection.head` onto Table.CheckHead and `selection.cell(row.id)` onto Table.CheckCell. Label both. Set `selected={selection.isSelected(row.id)}` on Table.Row.
- Use Table.Actions with a record-specific label and Menu.Item children. For bulk operations, give Table `bulkActions={{ count: selection.count, onClear: selection.clear, children: primaryButtons, more: extraMenuItems }}`. A row action affects only its own record. Checkboxes track a separate set of IDs. A header toggle affects the displayed scope. Use `selectAll` with a total and callback for all matching results.
- Preserve selection across sorting. Clear or explicitly disclose hidden selections after filtering. Name the affected records or count in ConfirmDialog. Keep the selection on failure and clear it after successful writes.

## Record pages

- Give each record a stable URL. Carry list query, filters, sort and pagination in the list URL. Back should restore the list, scroll position and originating row. If that row disappeared, focus a nearby result or filter.
- Use RecordHeader for the record’s name, short ID, status and next action. Use DescriptionList for core fields. Show one column for a contact. For an active job, prioritize site, crew and schedule. For a quote, prioritize total, customer and approval state.
- Start with an overview. Add Tabs when documents, activity or related work each need their own space. Use InlineEdit for independent changes. Keep related fields together in a form. Show save errors beside the draft.
- Use ResizablePanel to preview records while keeping the list available. Give the panel a label and keep the current row distinct from bulk selection. Move focus to the preview on open and restore it to the row on close.

## Connected screens

Follow **Examples → Job CRM** from queue to record to schedule. Use the same records and status labels throughout.

- **Queries** — SavedViews items use id, label and optional count. Store query, filters and order by view ID. Use onSave for named configurations.
- **Filtering** — DataToolbar accepts query, onQueryChange, filters and a sort object with options, value and onChange. Put ColumnVisibility inside it. Require the identifier column. Match visible IDs across headers and cells.
- **Pagination** — Filter and sort before taking the page. Provide matching total, pageSize and one-based page. Reset to one on query or size change. Clamp after deletion.
- **Workflow** — KanbanBoard takes columns with id and label and items with id, columnId and title. Supply onOpen and one onMove(id, columnId) for drag and accessible menu actions. Lock read-only cards.
- **Editing** — Use FormSection with columns set to 2 for short related fields. End the form with ActionBar for cancel, save and dirty state. Use SelectionBar for bulk actions.
- **Activity** — Pass dated TimelineItem entries to ActivityFeed. In onAddNote persist before appending. Reject on failure. Key by record ID to isolate drafts.
- **Tools** — Give ResizablePanel a label and panel when both regions must stay visible.
- **Global search** — Mount one CommandMenu with a visible trigger and unique IDs across sources. Give actions labels, keywords and onSelect callbacks. Keep the loader stable, forward AbortSignal and enable hotkey only when the host reserves Command or Control + K.
