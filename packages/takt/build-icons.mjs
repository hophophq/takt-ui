import { readFile, writeFile } from "node:fs/promises";
import ts from "typescript";

// Repeated absolute Bezier curves compress poorly at different positions.
// Convert only explicit, space-separated commands on our 0.001 unit grid.
// Leave shorthand, arcs and higher precision artwork exactly as supplied.
export function relativePath(path) {
  if (!/^M[MLCHVZ\d. -]+$/.test(path) || !path.includes("C")) return path;
  const arity = { M: 2, L: 2, C: 6, H: 1, V: 1, Z: 0 };
  let x = 0,
    y = 0,
    last = "",
    result = "";
  for (const [, command, body] of path.matchAll(/([MLCHVZ])([^MLCHVZ]*)/g)) {
    const values = body.trim() ? body.trim().split(/ +/) : [];
    if (
      values.length !== arity[command] ||
      values.some((v) => !/^-?\d+(?:\.\d{1,3})?$/.test(v)) ||
      (last === "Z" && command !== "M")
    )
      return path;
    const points = values.map((v) => Math.round(Number(v) * 1000));
    const code =
      command === "M" || command === "Z" ? command : command.toLowerCase();
    const relative = points.map((n, i) => {
      const origin = command === "M" ? 0 : command === "V" || i % 2 ? y : x;
      return (n - origin) / 1000;
    });
    result += (code === last && code !== "M" ? " " : code) + relative.join(" ");
    if (command === "V") y = points[0];
    else if (command === "H") x = points[0];
    else if (command !== "Z") [x, y] = points.slice(-2);
    last = code;
  }
  return result.replace(/ -/g, "-").replace(/(?<![\d.])0\./g, ".");
}

// The server uses the original synchronous artwork. Browser builds can split
// the same JSX by initial, keeping unrelated drawings out of the first load.
const directory = "dist/components/";
const file = directory + "IconArtwork.js";
const compiled = await readFile(file, "utf8");
const compact = compiled.replace(
  /\bd: "([^"]+)"/g,
  (_, path) => 'd: "' + relativePath(path) + '"',
);
await writeFile(file, compact);
const source = ts.createSourceFile(file, compact, ts.ScriptTarget.Latest);
const { aliases, brand } = await import("./dist/components/IconArtwork.js");
const imports = source.statements
  .filter(ts.isImportDeclaration)
  .map((node) => node.getText(source))
  .join("\n");
const drawings = source.statements
  .filter(ts.isVariableStatement)
  .flatMap((statement) => [...statement.declarationList.declarations])
  .find((node) => node.name.getText(source) === "brand").initializer.properties;
const sheets = new Map();
for (const drawing of drawings) {
  const name = drawing.name.text;
  if (!Object.hasOwn(brand, name)) throw Error("Unknown drawing " + name);
  const initial = name[0].toUpperCase();
  if (!sheets.has(initial)) sheets.set(initial, []);
  sheets.get(initial).push(drawing.getText(source));
}
const loaders = [];
for (const [initial, entries] of sheets) {
  const filename = "IconSheet" + initial + ".js";
  await writeFile(
    directory + filename,
    `${imports}
const drawings = { ${entries.join(",\n")} };
export default function Drawing({ name, id }) { return drawings[name](id); }
`,
  );
  loaders.push(`${initial}: lazy(() => import("./${filename}"))`);
}
await writeFile(
  directory + "IconBrowser.js",
  `
import { createElement, lazy } from "react";
const sheets = { ${loaders.join(",\n")} };
export const aliases = ${JSON.stringify(aliases)};
export const brand = Object.fromEntries(${JSON.stringify(Object.keys(brand))}.map(name =>
  [name, id => createElement(sheets[name[0].toUpperCase()], {name, id})]
));
`,
);
