import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
const out = path.resolve("artifacts");
fs.mkdirSync(out, { recursive: true });
const env = Object.fromEntries(
  Object.entries(process.env).filter(([k]) => !k.startsWith("npm_config_")),
);
const [result] = JSON.parse(
  execFileSync(
    process.platform === "win32" ? "npm.cmd" : "npm",
    ["pack", "--json", "--ignore-scripts", "--pack-destination", out],
    { cwd: "packages/takt", encoding: "utf8", env },
  ),
);
const files = result.files.map((f) => f.path);
for (const name of [
  ...["core", "specialized", "blocks", "layouts", "examples"].flatMap(
    (section) => ["dist/" + section + ".d.ts", "dist/" + section + ".js"],
  ),
  "dist/catalogue.d.ts",
  "dist/catalogue.js",
  "dist/tokens.css",
  "dist/index.d.ts",
  "dist/index.js",
  "dist/styles.css",
  "dist/styles-no-fonts.css",
  "dist/fonts/Inter.woff2",
  "dist/fonts/Inter-LICENSE.txt",
  "dist/components/IconBrowser.js",
  "ai/lookup.mjs",
  "ai/component-registry.json",
  "ai/component-registry.md",
  "README.md",
  "package.json",
])
  assert(files.includes(name), name);
for (const f of files)
  assert(
    /^(?:dist\/(?:(?:index|catalogue|core|specialized|blocks|layouts|examples|components\/[A-Z][A-Za-z]*)\.(?:js|d\.ts)|tokens\.css|styles(?:-no-fonts)?\.css|fonts\/Inter(?:\.woff2|-LICENSE\.txt))|ai\/(?:component-registry\.(md|json)|lookup\.mjs)|package\.json|README.md|LICENSE(?:\.md|\.txt)?|CHANGELOG.md)$/.test(
      f,
    ),
    "Unexpected package file " + f,
  );
console.log(
  "Verified",
  result.filename,
  files.length,
  "files",
  result.size,
  "bytes",
  result.integrity,
);
