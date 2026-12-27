---
name: takt-design
description: Build or review React screens and multi-screen apps with HopHop Takt. Use for Takt UI composition, responsive navigation, record workflows, forms, and light and dark styling.
---

# Build with Takt

The root import covers all sections. Use the installed registry’s `catalogue` field to find each entry’s section, category, role and topic path. Section imports use `@hophop-ai/takt/core`, `/specialized`, `/blocks`, `/layouts` or `/examples` when available in the installed version.

For an app, start with the [copyable TSX recipes](assets/screens.tsx). For standard queues, records and edits this is the only reference you need. Adapt the matching exports. They cover the common cases. For unfamiliar APIs, query the **installed registry** once with just the names you need.

```sh
node node_modules/@hophop-ai/takt/ai/lookup.mjs DataToolbar List.Item FormSection ActionBar MobileNav
```

Use `Icon.names` or `--tokens` as lookup arguments for the icon or token index. Typecheck. Open a single extra reference only for an unresolved decision. For older packages search the [reference](references/components.md) by heading and check the installed declarations. Avoid dumping registries, stylesheets or whole reference folders.

1. Name the user, entities, workflow and successful write. Give each fact one owner. See [architecture](references/app-architecture.md) for shared state.
2. Map routes and return paths. Preserve filters on Back. Derive active navigation from the route. See [navigation](references/navigation.md) for deep links.
3. Choose a [page pattern](references/page-patterns.md). Default to DataToolbar + List for queues, Table for comparisons, RecordHeader for details, FormSection + ActionBar inside a form for edits. Use Takt Select for single choices and set `required` on mandatory fields. Put filters inside DataToolbar.
4. Import named controls from `@hophop-ai/takt` and its `styles.css` once. The stylesheet includes Inter. Skip a separate font install. Wrap the app and portals in `.takt` with `data-scheme="dark"` for dark mode. Keep Page widths and headings consistent. Use Stack, quiet dividers, compact rows, text statuses and one primary Button. Avoid nested cards and gradients. Use `--tk-ink-2` for labels, `--tk-link` for links, `--tk-accent-fill` with `--tk-on-accent` for solids. See [visual rules](references/visual-language.md).
5. Plan each phone screen. Give AppShell a FolderNav in `sidebar` and MobileNav in `mobileNav` for persistent destinations. Keep one sticky bar. Stack fields and keep actions reachable. See [responsive patterns](references/responsive-design.md) for complex screens.
6. Connect [data and forms](references/data-and-forms.md). Separate drafts from saved records, validate before writing, retain failed edits and offer retry. Cover [interaction states](references/interaction-states.md).
7. Verify the whole task including reload, Back, cancel and failure. Check keyboard, touch, overflow and contrast at 375 and 1280 px in both themes. Use the [review checklist](references/quality-checklist.md) for a full audit. Report gaps.
