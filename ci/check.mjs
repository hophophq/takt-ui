import { spawnSync } from "node:child_process";
import fs from "node:fs";

import { parse } from "yaml";
import assert from "node:assert/strict";
const read = (p) => fs.readFileSync(p, "utf8");
const lib = JSON.parse(read("packages/takt/package.json"));
const registry = JSON.parse(read("packages/takt/ai/component-registry.json"));
const cli = (...args) =>
  spawnSync(process.execPath, ["ci/takt.mjs", ...args], { encoding: "utf8" });
assert.deepEqual(JSON.parse(cli("list", "--json").stdout), registry);
assert.equal(JSON.parse(cli("docs", "Badge", "--json").stdout).name, "Tag");
assert.equal(
  JSON.parse(cli("docs", "Table.Head", "--json").stdout).name,
  "Table.Head",
);
assert.equal(cli("docs", "Missing").status, 1);
const exports = await import("../packages/takt/dist/index.js");
assert.deepEqual(
  Object.keys(exports).sort(),
  registry.components
    .flatMap((c) => [
      c.name,
      ...c.aliases,
      ...c.parts.flatMap((p) => p.aliases ?? []),
    ])
    .sort(),
);
for (const c of registry.components) {
  if (c.catalogue.path[0] === "Slide") assert(fs.existsSync(c.example), c.name);
  else
    assert.match(
      c.example,
      /^https:\/\/www\.takt-ui\.dev\/components\/[\w-]+\/$/,
    );
  assert(fs.existsSync("packages/takt/" + c.source));
}
for (const folder of ["skills/takt-design", ".agents/skills/takt-component"]) {
  const file = folder + "/SKILL.md";
  const meta = parse(read(file).split("---")[1]);
  assert.equal(meta.name, folder.split("/").pop());
  assert(meta.description.length > 30);
}
for (const f of fs.readdirSync(".github/workflows")) {
  const y = parse(read(".github/workflows/" + f));
  assert(y.on && y.jobs);
  assert(!y.on.pull_request_target);
}
for (const f of fs
  .readdirSync(".changeset")
  .filter((f) => f.endsWith(".md") && f !== "README.md")) {
  const entry = read(".changeset/" + f).split("---");
  assert(["minor", "major", "patch"].includes(parse(entry[1])[lib.name]));
  assert(entry.slice(2).join("").trim());
}
console.log("Checked exports, examples, skills, workflows and changesets.");
