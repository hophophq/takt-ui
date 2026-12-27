# App architecture

Trace one actor from a starting screen through a write to every affected view. For dispatch, move a visit and verify both job and schedule. Build that path before shortcuts and batch actions.

## One owner per fact

- Customer owns identity, contact and default address. Prefill a new job, then keep the saved site on the job.
- Job owns customer ID, site, crew, stage and local visit time. Derive schedule, My jobs and open counts from the same records.
- Quote owns job ID, state, line items and the saved tax rate. Derive customer and totals. Changing user defaults leaves old quotes intact.
- Activity stores event ID, job ID, timestamp, actor and change. Sort newest first.
- User preferences own crew, appearance and defaults.

Use one shell for navigation and command search. Each route owns one main heading. Share formatters, status mappings and summaries. Resolve records by ID on each visit. Handle missing records explicitly.

Keep routes and queries in the URL, drafts local to an editor keyed by ID and permissions in the host. Commit related writes and activity together, then refresh affected queries. For synthetic examples version the storage key, handle failed writes, and reset only that key.
