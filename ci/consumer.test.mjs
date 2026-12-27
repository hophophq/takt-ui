import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import path from "node:path";
import { gzipSync } from "node:zlib";
import ts from "typescript";

const consumer = path.resolve("packages/consumer");
const { build } = createRequire(path.join(consumer, "package.json"))("esbuild");

test("installed lookup returns just the requested props, aliases and option shapes", () => {
  const lookup = (...names) =>
    spawnSync(process.execPath, ["packages/takt/ai/lookup.mjs", ...names], {
      encoding: "utf8",
    });
  const result = lookup(
    "DataToolbar",
    "Badge",
    "Table.Head",
    "MobileNav",
    "Tag",
  );
  assert.equal(result.status, 0, result.stderr);
  assert.match(
    result.stdout,
    /DataToolbar \{ query: string, onQueryChange: \(query: string\) => void/,
  );
  assert.match(result.stdout, /Table\.Head \{/);
  assert.match(result.stdout, /FilterField \{.*onChange:/);
  assert.match(result.stdout, /MobileNavItem \{.*href\?: string/);
  assert.equal(result.stdout.match(/^Tag \{/gm)?.length, 1);
  assert.doesNotMatch(result.stdout, /ActionBar/);
  assert.equal(lookup("MissingControl").status, 1);
  assert(lookup("Icon.names").stdout.trim().split(" ").includes("briefcase"));
  assert(lookup("--tokens").stdout.split(" ").includes("accent-fill"));
});

test("skill recipes compile in a strict consumer against the public package", () => {
  // Resolve React and Takt from a separate consumer, leaving the skill portable.
  const file = path.join(consumer, "SkillRecipes.tsx");
  const source = readFileSync("skills/takt-design/assets/screens.tsx", "utf8");
  const options = {
    strict: true,
    noEmit: true,
    skipLibCheck: true,
    target: ts.ScriptTarget.ES2022,
    jsx: ts.JsxEmit.ReactJSX,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
  };
  const host = ts.createCompilerHost(options);
  const read = host.readFile;
  host.readFile = (name) => (name === file ? source : read(name));
  const program = ts.createProgram([file], options, host);
  const diagnostics = ts.getPreEmitDiagnostics(program);
  assert.equal(diagnostics.length, 0, ts.formatDiagnostics(diagnostics, host));
});

test("a production Button loads no brand sheets and stays within the gzip budget", async () => {
  for (const splitting of [true, false]) {
    const result = await build({
      absWorkingDir: consumer,
      stdin: {
        contents: `import {createRoot} from "react-dom/client";
import {Button} from "@hophop-ai/takt";
import "@hophop-ai/takt/styles.css";
createRoot(document.body).render(<Button>Save</Button>);`,
        loader: "tsx",
        resolveDir: consumer,
      },
      bundle: true,
      loader: { ".woff2": "file" },
      jsx: "automatic",
      format: splitting ? "esm" : "iife",
      splitting,
      write: false,
      outdir: "out",
      metafile: true,
      minify: true,
      define: { "process.env.NODE_ENV": '"production"' },
    });
    const outputs = result.metafile.outputs;
    const initial = new Set();
    function visit(file) {
      if (initial.has(file)) return;
      initial.add(file);
      for (const dependency of outputs[file].imports)
        if (dependency.kind !== "dynamic-import") visit(dependency.path);
      if (outputs[file].cssBundle) visit(outputs[file].cssBundle);
    }
    visit("out/stdin.js");
    // Measure the separately cached font independently of the JS + CSS budget.
    const fonts = result.outputFiles.filter((file) =>
      file.path.endsWith(".woff2"),
    );
    assert.equal(fonts.length, 1);
    assert(fonts[0].contents.length < 330000, "Inter WOFF2 size");
    if (splitting) {
      for (const file of initial)
        assert(
          !Object.keys(outputs[file].inputs).some((name) =>
            /Icon(Artwork|Sheet[A-Z])\.js$/.test(name),
          ),
          file,
        );
    }
    const bytes = result.outputFiles
      .filter(
        (file) =>
          !file.path.endsWith(".woff2") &&
          initial.has(path.relative(consumer, file.path)),
      )
      .reduce((n, f) => n + gzipSync(f.contents).length, 0);
    assert(
      bytes > 60000 && bytes < (splitting ? 102000 : 125000),
      `Button JS + CSS with splitting=${splitting}: ${bytes} gzip bytes`,
    );
  }
});

test("the host-managed stylesheet bundles without a font loader or font assets", async () => {
  const { outputFiles } = await build({
    absWorkingDir: consumer,
    stdin: {
      contents: 'import "@hophop-ai/takt/styles-no-fonts.css";',
      resolveDir: consumer,
    },
    bundle: true,
    write: false,
    outdir: "out",
  });
  const css = outputFiles.find((file) => file.path.endsWith(".css")).text;
  assert.match(css, /\.tk-button/);
  assert.match(css, /var\(--font-inter,/);
  assert.doesNotMatch(css, /@font-face|\.woff2/);
});

test("each package-only demo renders with only the installed component package and React", async () => {
  const { components: all } = JSON.parse(
    readFileSync("packages/takt/ai/component-registry.json", "utf8"),
  );
  const components = all.filter((c) => c.catalogue.path[0] === "Slide");
  assert(components.length > 0);
  const { outputFiles } = await build({
    absWorkingDir: consumer,
    stdin: {
      contents: `
 import {renderToStaticMarkup} from "react-dom/server";
 ${components.map(({ name, example }) => "import {" + name + 'BasicDemo} from "' + path.resolve(example).split(path.sep).join("/") + '";').join("\n")}
 ${components.map(({ name }) => "if (!renderToStaticMarkup(<" + name + 'BasicDemo/>)) throw Error("Empty ' + name + ' demo");').join("\n")}
 `,
      loader: "tsx",
      resolveDir: consumer,
    },
    platform: "node",
    bundle: true,
    jsx: "automatic",
    format: "esm",
    packages: "external",
    loader: { ".webp": "dataurl" },
    write: false,
  });
  const result = spawnSync(process.execPath, ["--input-type=module"], {
    cwd: consumer,
    input: outputFiles[0].text,
    encoding: "utf8",
  });
  assert.equal(result.status, 0, result.stderr);
  assert.equal(result.stderr, "");
});
