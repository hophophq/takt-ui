# Takt UI

React 19 components, icons and design tokens for field service and operations software. The package includes TypeScript declarations, light and dark themes and a searchable API registry.

[Documentation](https://www.takt-ui.dev/) · [Component gallery](https://www.takt-ui.dev/components/) · [Installation](https://www.takt-ui.dev/installation/) · [API reference](packages/takt/ai/component-registry.md)

## Use Takt UI

Install the package in a React 19 app.

```sh
npm install @hophop-ai/takt
```

Load the stylesheet once and wrap the components in a Takt scope. Use `@hophop-ai/takt/styles-no-fonts.css` if your app supplies its own font.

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
