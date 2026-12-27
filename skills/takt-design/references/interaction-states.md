# Interaction states

For each route choose a likely failure and a recovery action. Keep labels and recovery behavior consistent on desktop and phone.

- **Initial load** — Keep the header stable and mark the region busy. Skeleton is decorative. Label Spinner or Progress when they communicate state.
- **Refresh** — Keep results, query, selection and scroll. Cancel obsolete searches.
- **Empty** — Use EmptyState with New job on first use or Clear filters after a search. Keep the criteria visible. For a missing record link back to its collection.
- **Invalid** — Use field errors and a Callout for cross-field problems. Focus the first problem and keep every value.
- **Saving** — Set loading on the initiating Button, prevent repeat writes and preserve focus. Drive WorkingState from actual progress on long tasks.
- **Failure** — Keep the draft and selection. Describe the problem beside the action and offer retry and cancel.
- **Saved** — Refresh counts and linked views. Show the result in place. Keep brief Toast feedback inside the theme scope.
- **Discard or delete** — Use ConfirmDialog naming the record or count. Cancel leaves the original intact. For ProposedChange show the difference and apply only after acceptance.
- **Read-only** — Hide unavailable writes or explain disabled actions. Enforce the guard on direct routes and in the write handler.

Keep optional help in Collapsible or Popover. Use CodeBlock for snippets and CopyButton for copyable values.
