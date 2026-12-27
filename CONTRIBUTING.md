# Contributing to Takt UI

Use Node 24 and pnpm 10.19.0. Start a branch from `main` and run `pnpm install --frozen-lockfile`.

1. Reproduce the issue with synthetic data. Describe the user interaction and expected result.
2. Update the component, types and tests in [packages/takt](packages/takt). Keep host application data, routing and persistence outside the component.
3. Register new controls in [the catalogue](packages/takt/src/catalogue.ts). Run `pnpm registry` for changes to exports or props and include the generated files.
4. For a user-facing package change, run `pnpm changeset` and explain the impact on consumers.
5. Run `pnpm check`, `pnpm pack:check` and `pnpm test:browser`. Install Chromium with `pnpm exec playwright install chromium` if needed.

Include test results, compatibility concerns and any gaps in the pull request. Check keyboard navigation and both themes for UI changes. Use [the reporting guide](SECURITY.md) for security issues.
