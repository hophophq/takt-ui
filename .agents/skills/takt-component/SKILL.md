---
name: takt-component
description: Use inside the Takt repository when adding, modifying or reviewing a component, its typed props, styles, demos, tests and release note.
---

# Maintain a component

1. Read the root AGENTS.md and the package guidance for the files you touch. Find the closest API in packages/takt/ai/component-registry.md.
2. Compare the control with the HopHop design system in both themes. Record any differences in behavior, variants or sizes. Link the matching public documentation when available. Describe the user decision, the data the host owns and any incompatible prop change. Preserve existing behavior during a refactor.
3. Implement in packages/takt/src. Export the component and public prop types through index.ts. Use .js suffixes on relative imports for NodeNext. Add an explicit client boundary for hooks.
4. Add a render test and interaction coverage for the most likely error. Exercise the public import from @hophop-ai/takt. Register new components in packages/takt/src/catalogue.ts. Update the relevant consumer guidance.
5. Run pnpm registry. Review both generated references. Include a changeset for a user-facing package change.
6. Run pnpm check, pnpm pack:check and, where Chromium is available, pnpm test:browser. Report anything unverified. Keep private app code and screenshots out of public fixtures.
