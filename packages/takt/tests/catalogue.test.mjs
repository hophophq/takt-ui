import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import * as library from "@hophop-ai/takt";
import {
  categories,
  placement,
  sectionIds,
  topicMembers,
  validateCatalogue,
} from "@hophop-ai/takt/catalogue";

const { components } = JSON.parse(
  readFileSync(
    new URL("../ai/component-registry.json", import.meta.url),
    "utf8",
  ),
);
const ids = components.map((c) => c.name);

test("every registered name occurs once under its documented owner", () => {
  validateCatalogue(ids);
  assert.throws(() => validateCatalogue([...ids, ids[0]]), /Duplicate/);
  assert.throws(() => validateCatalogue(ids.slice(1)), /Unknown/);
  assert.throws(() => validateCatalogue([...ids, "UnknownEntry"]), /Missing/);
  for (const group of categories) {
    assert.deepEqual(group.roots.flatMap(topicMembers), group.ids);
    for (const name of group.ids) {
      const item = placement(name);
      assert.equal(item.path.at(-1), name);
      assert.equal(group.name, item.category);
      assert.equal(group.section, item.section);
      assert.ok(group.roots.includes(item.path[0]));
    }
  }
  assert.deepEqual(placement("AskButton").path, ["Button", "AskButton"]);
  assert.equal(placement("AskButton").role, "Recipe");
  assert.deepEqual(placement("SplitButton").path, [
    "ButtonGroup",
    "SplitButton",
  ]);
  assert.deepEqual(placement("FilterChip").path, [
    "FilterMenu",
    "FilterChips",
    "FilterChip",
  ]);
  for (const name of ["Button", "ButtonGroup", "IconButton", "CopyButton"])
    assert.equal(placement(name).role, "Core");
});

test("section imports share implementations and aliases with the package root", async () => {
  const names = [];
  for (const section of sectionIds) {
    const group = await import("@hophop-ai/takt/" + section);
    const expected = components
      .filter((c) => c.catalogue.section === section)
      .flatMap((c) => [
        c.name,
        ...c.aliases,
        ...c.parts.flatMap((p) => p.aliases ?? []),
      ]);
    assert.deepEqual(Object.keys(group).sort(), expected.sort(), section);
    for (const name of expected) {
      assert.equal(group[name], library[name], name);
      names.push(name);
    }
  }
  assert.deepEqual(names.sort(), Object.keys(library).sort());
});
