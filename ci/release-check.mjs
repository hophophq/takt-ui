import fs from "node:fs";
import assert from "node:assert/strict";
const manifest = JSON.parse(
  fs.readFileSync("packages/takt/package.json", "utf8"),
);
assert.equal(
  manifest.private,
  false,
  "Set private to false only after the package review",
);
assert.equal(manifest.name, "@hophop-ai/takt");
assert.equal(
  manifest.repository.url,
  "git+https://github.com/" + process.env.GITHUB_REPOSITORY + ".git",
);
assert(
  manifest.license &&
    manifest.license !== "UNLICENSED" &&
    fs.existsSync("packages/takt/LICENSE"),
  "Choose an approved license and include its file",
);
assert.match(manifest.version, /^\d+\.\d+\.\d+(-[a-z0-9.-]+)?$/);
assert.equal(
  process.env.GITHUB_REF,
  "refs/tags/v" + manifest.version,
  "Release the exact version tag",
);
const tag = manifest.version.includes("-") ? "next" : "latest";
const tarball = "artifacts/hophop-ai-takt-" + manifest.version + ".tgz";
assert(fs.existsSync(tarball));
fs.appendFileSync(
  process.env.GITHUB_OUTPUT,
  "tarball=" + tarball + "\ntag=" + tag + "\n",
);
