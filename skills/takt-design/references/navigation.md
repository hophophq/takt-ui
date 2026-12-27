# Navigation

Use the host router. A static demo can use hash paths for direct entry.

- Push real destinations. Replace transient edits in `/jobs?view=mine&crew=North&page=2`. Preserve the row ID and scroll offset in history state. Back restores filters, position and focus. Fall back to an adjacent row or filter if the record moved.
- Open `/jobs/WO-1048` from its list, customer or schedule. Focus the page heading or first field. Keep a safe parent link for missing records and direct entry. Allow only internal return paths.
- Prefill `/jobs/new?customer=C-102` from `/customers/C-102`. Save opens the new record. Cancel returns to the origin. Guard dirty drafts on exit and reload. Canceling discard keeps every field.
- For `/jobs/WO-1048/edit` keep Jobs active. Link quotes such as `/quotes/Q-1042` back to the job. For View on schedule resolve the current job by ID, open its local day such as `/schedule?date=2030-07-14`, clear obstructing filters and reveal the visit.
- Share route IDs and href or onClick across FolderNav and MobileNav. Use SavedViews for queries, Tabs for record sections, Menu for actions, Select for values and Breadcrumbs for hierarchy. Keep a visible CommandMenu trigger and respect host shortcuts.
