# Takt UI

React 19 components, icons and design tokens for field service and operations software. The package includes TypeScript declarations, light and dark themes and a searchable API registry.

[Documentation](https://www.takt-ui.dev/) · [Component gallery](https://www.takt-ui.dev/components/) · [Installation](https://www.takt-ui.dev/installation/) · [API reference](packages/takt/ai/component-registry.md)

## Use Takt UI

To try the first version before it reaches npm, build the package with Node 24 and pnpm 10.19.0.

```sh
git clone https://github.com/hophophq/takt-ui.git
cd takt-ui
pnpm install --frozen-lockfile
pnpm --dir packages/takt pack --out ../../takt.tgz
```

From your React app, run `npm install ../takt-ui/takt.tgz` with the path to the archive. Load the stylesheet once and wrap the components in a Takt scope.

```tsx
import { Button } from "@hophop-ai/takt";
import "@hophop-ai/takt/styles.css";

export function Schedule() {
  return (
    <div className="takt">
      <Button variant="primary">Schedule visit</Button>
    </div>
  );
}
```

Use `data-scheme="dark"` on the wrapper to switch themes. See the [package guide](packages/takt/README.md) for section imports and the [design skill](skills/takt-design/SKILL.md) for composition patterns.

## Develop the library

The [package](packages/takt) contains the source and tests. A [small consumer](packages/consumer) checks the public imports, bundle size and browser behavior. All checks run here without a separate application.

```sh
pnpm check
pnpm pack:check
pnpm exec playwright install chromium
pnpm test:browser
```

Look up a specific control with `pnpm takt docs Button`. Regenerate the registry after API changes with `pnpm registry`.

For an optional theme comparison, run `node ci/theme.mjs <theme.css>` with an approved local theme. Review changes before using `--write`. Regenerate icons with `pnpm icons --from <svg-directory>` when the icon set changes.

See [Contributing](CONTRIBUTING.md), [releases](docs/releasing.md) and the [MIT license](LICENSE).
