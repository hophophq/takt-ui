# Working on HopHop Takt

This repository contains a standalone React component package and its consumer tests. Applications outside this repo consume versioned packages. Never pull in application source, customer records, private APIs or internal deployment credentials.

Follow the HopHop design system for controls. Compare names, defaults, variants, sizing, keyboard behavior and light and dark states. See README.md for the optional theme comparison.

## Find the right file

| Work                                   | Start here                                                  |
| -------------------------------------- | ----------------------------------------------------------- |
| Component behavior, tokens and exports | [Library guide](packages/takt/AGENTS.md)                    |
| Tests, packaging and releases          | [CI guide](ci/AGENTS.md)                                    |
| Using Takt components                  | [Consumer skill](skills/takt-design/SKILL.md)               |
| Developing this library                | [Contributor skill](.agents/skills/takt-component/SKILL.md) |

Use Node 24 and the pnpm version pinned in package.json. Run `pnpm install --frozen-lockfile` from the root. Keep the scope of each change small. Update code, usage guidance, tests and release notes together when behavior changes.

## Before opening a PR

- Run `pnpm registry` after changing exports or props. Commit the generated references. Edit the source to fix drift.
- Run `pnpm check` and `pnpm pack:check`. Run the browser checks for UI work. Document visual changes and the tested widths.
- Keep generated builds, package archives, screenshots and secrets out of Git.
- Use the release guide when explicitly asked to release. Ordinary development needs no credentials.
