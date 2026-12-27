# Component library

The entry point is src/index.ts. Each public component has a typed function, a props object and a render test. Keep implementation helpers private until there is a consumer use case. Client components keep the "use client" directive.

Use src/tokens.css for generated design values and src/theme.css for component styles. Follow the theme comparison instructions in the root README. Keep light and dark states equivalent. Provide keyboard access, explicit names and focus indicators. Test empty, disabled, failed and successful states where they apply.

Expose callbacks and controlled values. Keep route handlers, authentication and data writes in the host app. Use React and web APIs without a Next.js dependency. The public contract includes the CSS import and .takt scope.

Run `pnpm --filter @hophop-ai/takt test` from the root. Add new public API to src/catalogue.ts and regenerate the registry.
