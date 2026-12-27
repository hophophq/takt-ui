import { readFileSync } from "node:fs";

const registry = JSON.parse(
  readFileSync(
    new URL("../packages/takt/ai/component-registry.json", import.meta.url),
    "utf8",
  ),
);
const help = `Takt workspace CLI

pnpm takt list [--json]
pnpm takt docs <name> [--json]

Examples
  pnpm takt docs Button
  pnpm takt docs Table.Head
  pnpm --silent takt list --json`;

const args = process.argv.slice(2);
const json = args.at(-1) === "--json";
if (json) args.pop();
const [command, name] = args;
function describe({ name, props }) {
  return [
    name,
    ...props.map(
      (p) => "  " + p.name + (p.required ? " (required)" : "") + "  " + p.type,
    ),
  ].join("\n");
}
function run() {
  if (
    !json &&
    (!args.length ||
      (args.length === 1 && ["--help", "help", "-h"].includes(command)))
  )
    return help;
  if (command === "list" && args.length === 1) {
    return json
      ? JSON.stringify(registry, null, 2)
      : registry.components.map((c) => c.name).join("\n");
  }
  if (command !== "docs" || args.length !== 2) throw new Error(help);
  const matches = (text) => text.toLowerCase() === name.toLowerCase();
  for (const item of registry.components) {
    const part = item.parts.find(
      (p) => matches(p.name) || p.aliases?.some(matches),
    );
    if (part) return json ? JSON.stringify(part, null, 2) : describe(part);
    if (matches(item.name) || item.aliases.some(matches)) {
      if (json) return JSON.stringify(item, null, 2);
      return [
        describe(item),
        ...item.parts.map(describe),
        "Example  " + item.example,
      ].join("\n\n");
    }
  }
  throw new Error(
    "Unknown component '" +
      name +
      "'. Run pnpm takt list to see available names.",
  );
}
try {
  console.log(run());
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
