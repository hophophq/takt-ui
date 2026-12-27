# Responsive design

Use the available container width. Keep data and drafts above layouts that change. Prefer built-in wrapping and container queries. Use ResizeObserver if rendering needs the measured width.

- AppShell shows FolderNav on desktop. Below 760px its `mobileNav` slot replaces the default toggle. Keep secondary destinations reachable. Allow one sticky bottom bar and respect safe areas.
- Keep the next job and primary action near the top. Wrap linked Stat summaries. On phones show one day's agenda with previous, today and next actions, local time and crew.
- Use Table for comparisons and List with title, status and one secondary line for a narrow queue. Preserve query, sorting, page and selection. Keep the identifier and touch actions reachable. Contain horizontal scrolling inside the table or KanbanBoard. Offer a move menu.
- ResizablePanel stacks both regions below 560px by default. For a single pane, switch between ListPage and DetailPage and include Back.
- FormSection with two columns stacks below 32rem. Use single-column long fields. Stack quote lines with labeled removal and keep totals near Save. Let ActionBar wrap. Check the last input with the software keyboard open.
- Use Dialog for decisions and Sheet with `mobile="full"` for longer tasks. Keep dismiss and submit available without hover.

Test the task after resizing, rotating and changing theme. Check long names, amounts, loading, empty results and page overflow.
