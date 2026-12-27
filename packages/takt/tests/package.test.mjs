import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import * as library from "@hophop-ai/takt";
test("runtime exports match the component registry", () => {
  const registry = JSON.parse(
    fs.readFileSync("ai/component-registry.json", "utf8"),
  );
  assert.deepEqual(
    Object.keys(library).sort(),
    registry.components
      .flatMap((c) => [
        c.name,
        ...c.aliases,
        ...c.parts.flatMap((p) => p.aliases ?? []),
      ])
      .sort(),
  );
});
test("tools can load the package registry and design tokens", async () => {
  const { default: api } = await import("@hophop-ai/takt/registry.json", {
    with: { type: "json" },
  });
  assert.equal(api.package, "@hophop-ai/takt");
  assert.equal(
    fs.readFileSync(
      new URL(import.meta.resolve("@hophop-ai/takt/tokens.css")),
      "utf8",
    ),
    fs.readFileSync("src/tokens.css", "utf8"),
  );
});

test("stylesheet entry resolves", () => {
  assert(
    fs.existsSync(new URL(import.meta.resolve("@hophop-ai/takt/styles.css"))),
  );
});

test("original Takt names resolve to the platform components", () => {
  assert.equal(library.Menu, library.DropdownMenu);
  assert.equal(library.Tag, library.Badge);
  assert.equal(library.Divider, library.Separator);
});
