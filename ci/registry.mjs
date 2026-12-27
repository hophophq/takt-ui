import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import {
  categories,
  placement,
  sections,
  topicMembers,
  validateCatalogue,
} from "../packages/takt/src/catalogue.ts";
import { describe } from "./prop-notes.mjs";
const root = "packages/takt",
  entry = root + "/src/index.ts";
const config = ts.readConfigFile(
  root + "/tsconfig.json",
  ts.sys.readFile,
).config;
const { options } = ts.parseJsonConfigFileContent(config, ts.sys, root);
const program = ts.createProgram([entry], options);
const checker = program.getTypeChecker();
const moduleSymbol = checker.getSymbolAtLocation(program.getSourceFile(entry));

// Keep the Takt surface concise. React and primitive props stay in the .d.ts files.
// Prefer literal parameter defaults. Computed or delegated defaults need a reader-facing label.
const defaults = {
  "Avatar.src": "image",
  "Callout.icon": "By tone",
  "Stack.align": "By direction",
  "Select.searchable": "Over 8 options",
  "Select.placement": "bottom-start",
  "Select.placeholder": "Select…",
  "MultiSelect.searchable": "Remote or over 8 options",
  "Combobox.clearable": "false",
  "Combobox.minQueryLength": "2",
  "Combobox.searchPlaceholder": "Search…",
  "Combobox.emptyText": "No matches",
  "Timeline.now": "Today",
  "DateRangePicker.presets": "Weeks and months",
  "Stepper.completed": "Prior steps",
  "MoneyInput.maxFractionDigits": "By currency",
  "QuantityInput.locale": "de-DE",
  "Shortcut.tone": "default",
  "Tooltip.delayDuration": "350",
  "Toast.duration": "By urgency",
};
function defaultFor(component, prop, bindings) {
  const key = component + "." + prop;
  if (defaults[key]) return defaults[key];
  const init = bindings.find(
    (b) => (b.propertyName ?? b.name).getText().replaceAll('"', "") === prop,
  )?.initializer;
  if (init) {
    if (ts.isStringLiteral(init)) return init.text || undefined;
    const text = init.getText();
    if (/^(-?[0-9.]+|true|false|null|\[\]|[A-Z]\w*)$/.test(text)) return text;
  }
  if (["DatePicker", "DateRangePicker"].includes(component))
    return {
      clearable: "false",
      disabled: "false",
      invalid: "false",
      inputSize: "md",
      placement: "bottom-start",
      quickPicks: "true",
      allowTyping: "false",
    }[prop];
  if (["NumberInput", "QuantityInput", "MoneyInput"].includes(component))
    return {
      inputSize: "md",
      step: "1",
      grouping: "true",
      stepper: "false",
      invalid: "false",
      minFractionDigits: "0",
    }[prop];
}
function propsOf(node, component) {
  if (!node.parameters.length) return [];
  const bindings = node.parameters[0].name.elements ?? [];
  return checker
    .getTypeAtLocation(node.parameters[0])
    .getProperties()
    .flatMap((p) => {
      const decl = p.declarations?.[0];
      if (!decl || decl.getSourceFile().isDeclarationFile) return [];
      return [
        {
          name: p.name,
          description:
            ts.displayPartsToString(p.getDocumentationComment(checker)) ||
            describe(component, p.name),
          defaultValue: defaultFor(component, p.name, bindings),
          required: !(p.flags & ts.SymbolFlags.Optional),
          type:
            decl.type?.getText().replace(/\s+/g, " ").replace(/^\| /, "") ||
            checker.typeToString(checker.getTypeOfSymbolAtLocation(p, node)),
        },
      ];
    });
}
// Include data shapes used by controls without expanding React's native props.
const types = {};
const entries = [];
const aliases = new Map();
const declarations = new Map();
for (const alias of checker.getExportsOfModule(moduleSymbol)) {
  const symbol =
    alias.flags & ts.SymbolFlags.Alias
      ? checker.getAliasedSymbol(alias)
      : alias;
  const shape = symbol.declarations?.find(ts.isInterfaceDeclaration);
  if (
    shape &&
    !alias.name.endsWith("Props") &&
    !shape.getSourceFile().isDeclarationFile
  ) {
    types[alias.name] = shape
      .getText()
      .replace(/\/\*[\s\S]*?\*\//g, "")
      .replace(/^export interface /, "")
      .replace(/\s+/g, " ");
  }
  const node = symbol.valueDeclaration;
  if (!node || !ts.isFunctionDeclaration(node)) continue;
  const name = alias.getName();
  if (symbol.name !== name) {
    const labels = aliases.get(node) ?? [];
    labels.push(name);
    aliases.set(node, labels);
    continue;
  }
  declarations.set(name, node);
  const source = path
    .relative(root, node.getSourceFile().fileName)
    .split(path.sep)
    .join("/");
  // Use permanent component links so the library can build without a website checkout.
  const slug = name.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
  const demo =
    placement(name).path[0] === "Slide"
      ? "packages/takt/tests/demos/" + name + ".tsx"
      : "https://www.takt-ui.dev/components/" + slug + "/";
  const parts = checker
    .getTypeAtLocation(node)
    .getProperties()
    .flatMap((part) => {
      const signature = checker
        .getTypeOfSymbolAtLocation(part, node)
        .getCallSignatures()[0];
      const declaration = signature?.getDeclaration();
      if (declaration) declarations.set(name + "." + part.name, declaration);
      return declaration
        ? [
            {
              name: name + "." + part.name,
              props: propsOf(declaration, name + "." + part.name),
            },
          ]
        : [];
    });
  entries.push({
    name,
    source,
    example: demo,
    props: propsOf(node, name),
    parts,
  });
}
validateCatalogue(entries.map((c) => c.name));
// Only fixed-prop wrappers delegate defaults. Documentation ownership alone
// does not imply the same props or behavior as the parent.
const delegates = new Set([
  "BrandIcon",
  "CallControl",
  "CheckAnswerControl",
  "FileGrid",
  "ResourceGantt",
]);
for (const c of entries) {
  c.catalogue = placement(c.name);
  if (delegates.has(c.name)) {
    const base = entries.find((x) => x.name === c.catalogue.path.at(-2));
    for (const prop of c.props) {
      prop.defaultValue ??= base.props.find(
        (p) => p.name === prop.name,
      )?.defaultValue;
    }
  }
  c.aliases = aliases.get(declarations.get(c.name)) ?? [];
  for (const part of c.parts) {
    const names = aliases.get(declarations.get(part.name));
    if (names) part.aliases = names;
  }
}
entries.sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0));
const registry = {
  package: "@hophop-ai/takt",
  stylesheet: "@hophop-ai/takt/styles.css",
  components: entries,
  types,
};
let md =
  "# Takt component reference\n\nGenerated by `pnpm registry`. Import named exports from `@hophop-ai/takt`. See the TypeScript declarations for inherited attributes.\n";
for (const { section, name, roots } of categories) {
  md +=
    "\n**" +
    sections[section].title +
    " / " +
    name +
    "**\n\n" +
    roots.map((id) => "[" + id + "](#" + id.toLowerCase() + ")").join(", ") +
    "\n";
}
for (const component of entries) {
  for (const c of [component, ...component.parts]) {
    md += "\n" + (c === component ? "## " : "### ") + c.name + "\n\n";
    if (c === component) {
      const { section, category, path, role } = c.catalogue;
      md +=
        [sections[section].title, category, ...path.slice(0, -1), role].join(
          " / ",
        ) + "\n\n";
      const related = topicMembers(c.name).slice(1);
      if (related.length)
        md +=
          "Includes " +
          related
            .map((id) => "[" + id + "](#" + id.toLowerCase() + ")")
            .join(", ") +
          ".\n\n";
    }
    if (c.aliases?.length)
      md +=
        "Also exported as " +
        c.aliases.map((alias) => "`" + alias + "`").join(", ") +
        ".\n\n";
    for (const p of c.props)
      md +=
        "- `" +
        p.name +
        "`" +
        (p.required ? " (required)" : "") +
        " — `" +
        p.type +
        "`" +
        (p.defaultValue ? " (default `" + p.defaultValue + "`)" : "") +
        " — " +
        p.description +
        "\n";
    if (!c.props.length) md += "No additional props.\n";
  }
}
for (const [file, body] of [
  [
    "packages/takt/ai/component-registry.json",
    JSON.stringify(registry, null, 2) + "\n",
  ],
  ["packages/takt/ai/component-registry.md", md],
  ["skills/takt-design/references/components.md", md],
]) {
  if (process.argv.includes("--check")) {
    if (!fs.existsSync(file) || fs.readFileSync(file, "utf8") !== body)
      throw Error(file + " is stale. Run pnpm registry.");
  } else fs.writeFileSync(file, body);
}
console.log("Registry:", entries.map((c) => c.name).join(", "));
