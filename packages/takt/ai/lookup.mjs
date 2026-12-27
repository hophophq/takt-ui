// Query the installed registry without a Takt checkout.
import { readFileSync } from "node:fs";

const { components, types } = JSON.parse(
  readFileSync(new URL("./component-registry.json", import.meta.url), "utf8"),
);
const names = process.argv.slice(2);
const entries = new Map();
for (const component of components) {
  for (const name of [component.name, ...component.aliases])
    entries.set(name.toLowerCase(), component);
  for (const part of component.parts)
    for (const name of [part.name, ...(part.aliases ?? [])]) entries.set(name.toLowerCase(), part);
}
if (!names.length || names.includes("--help")) {
  console.log(
    "Usage: node node_modules/@hophop-ai/takt/ai/lookup.mjs DataToolbar List.Item Button",
  );
  console.log("Additional queries: Icon.names, --tokens");
  console.log(components.map((c) => c.name).join(" "));
} else {
  const printed = new Set();
  const related = new Set();
  for (const name of new Set(names)) {
    if (name === "Icon.names") {
      const { Icon } = await import("../dist/components/Icon.js");
      console.log(Icon.names.join(" "));
      continue;
    }
    if (name === "--tokens") {
      const css = readFileSync(
        new URL("../dist/styles.css", import.meta.url),
        "utf8",
      );
      const tokens = new Set();
      for (const [, declarations] of css.matchAll(/^\.takt\s*\{([^}]*)\}/gm))
        for (const [, token] of declarations.matchAll(/--tk-([a-z0-9-]+):/g))
          tokens.add(token);
      console.log("CSS variables with prefix --tk-");
      console.log([...tokens].filter((n) => !n.startsWith("tag-")).join(" "));
      console.log(
        "tag-{hue}-{bg,fg,ring,solid} hues",
        [...tokens]
          .filter((n) => /^tag-.+-bg$/.test(n))
          .map((n) => n.slice(4, -3))
          .join(" "),
      );
      continue;
    }
    const item = entries.get(name.toLowerCase());
    if (!item) {
      if (Object.hasOwn(types, name)) related.add(name);
      else {
        console.error(
          `Unknown Takt component or type: ${name}. Use --help to list components.`,
        );
        process.exitCode = 1;
      }
      continue;
    }
    if (printed.has(item.name)) continue;
    printed.add(item.name);
    const props = item.props.map((p) => {
      for (const word of p.type.match(/\w+/g) ?? [])
        if (Object.hasOwn(types, word)) related.add(word);
      return (
        p.name +
        (p.required ? "" : "?") +
        ": " +
        p.type +
        (p.defaultValue === undefined ? "" : " = " + p.defaultValue)
      );
    });
    console.log(item.name + " { " + props.join(", ") + " }");
    if (item.parts?.length)
      console.log("  " + item.parts.map((p) => p.name).join(" "));
  }
  for (const name of related) console.log(types[name]);
}
