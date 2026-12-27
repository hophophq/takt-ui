import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";
import { chromium } from "playwright";

const consumer = path.resolve("packages/consumer");
const { build } = createRequire(path.join(consumer, "package.json"))("esbuild");
const { outputFiles } = await build({
  absWorkingDir: consumer,
  stdin: {
    resolveDir: consumer,
    loader: "tsx",
    contents: `
    import {createRoot} from "react-dom/client";
    import {Button,Icon,Input,InlineEdit,QuantityInput,ResourceTimeline,Select} from "@hophop-ai/takt";
    import "@hophop-ai/takt/styles.css";
    const root=createRoot(document.getElementById("root"));
    window.draw = (names=[]) => root.render(<>
      <Input label="Address" error="Please enter a street" />
      <Button variant="primary" icon="plus">Save</Button>
      <Button variant="danger">Delete</Button>
      <a style={{color:"var(--tk-link)",backgroundColor:"var(--tk-accent-soft)"}}>Active</a>
      <div id="icons">{names.map((name,i)=><Icon key={i} name={name} label={name}/>)}</div>
    </>);
    window.names=Icon.names;
    window.drawSchedule = (compact) => root.render(<ResourceTimeline
      resources={[{id:"a",label:"Team A"},{id:"b",label:"Team B"}]}
      events={["Survey","Repair"].map(title=>({id:title,title,resourceId:"a",start:9,end:11}))}
      start={8.5} end={17.5} compact={compact}
      onSelect={id=>window.selected=id}
      onAssign={(id,team)=>window.assignment=[id,team]} />);
    window.drawPicker = () => root.render(<form>
      <Select label="Crew" name="crew" required>
        <option value="a">A</option>
        <optgroup label="Away" disabled><option value="b">B</option></optgroup>
        <option value="c">C</option>
      </Select>
      <InlineEdit aria-label="Status" value="open" options={[{value:"open",label:"Open"},{value:"done",label:"Done"}]} onSave={(value)=>{window.saved=value}}/>
      <QuantityInput aria-label="Distance" value={1} onValueChange={()=>{}} unit="m" onUnitChange={unit=>{window.unit=unit}} units={[{value:"m",label:"m"},{value:"cm",label:"cm"}]}/>
      <button type="reset">Reset</button>
    </form>);
    window.draw();
  `,
  },
  bundle: true,
  loader: { ".woff2": "file" },
  jsx: "automatic",
  format: "esm",
  splitting: true,
  write: false,
  outdir: "out",
  minify: true,
  define: { "process.env.NODE_ENV": '"production"' },
});
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  const errors = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const requests = [];
  await page.route("**/*", (route) => {
    const file = path.basename(new URL(route.request().url()).pathname);
    if (!file)
      return route.fulfill({
        contentType: "text/html",
        body: '<!doctype html><link rel="stylesheet" href="stdin.css"><div class="takt" id="root" style="background:var(--tk-surface)"></div><script type="module" src="stdin.js"></script>',
      });
    requests.push(file);
    const asset = outputFiles.find((f) => path.basename(f.path) === file);
    if (!asset) return route.abort();
    return route.fulfill({
      contentType: file.endsWith(".woff2")
        ? "font/woff2"
        : file.endsWith(".css")
          ? "text/css"
          : "text/javascript",
      body: Buffer.from(asset.contents),
    });
  });
  await page.goto("http://127.0.0.1:39171/");
  await page.locator("label").waitFor();
  const button = page.locator("[data-variant=primary]");
  assert.match(
    await button.evaluate((el) => getComputedStyle(el).fontFamily),
    /^"Takt Inter"/,
  );
  assert.deepEqual(
    await page.evaluate(async () => {
      await document.fonts.ready;
      return [...document.fonts].map((face) => [face.family, face.status]);
    }),
    [["Takt Inter", "loaded"]],
  );
  assert.equal(requests.filter((file) => file.endsWith(".woff2")).length, 1);
  await page
    .locator("#root")
    .evaluate((el) => el.style.setProperty("--font-inter", "monospace"));
  assert.match(
    await button.evaluate((el) => getComputedStyle(el).fontFamily),
    /^monospace/,
  );
  await page
    .locator("#root")
    .evaluate((el) => el.style.removeProperty("--font-inter"));
  const sheets = () => requests.filter((name) => name.startsWith("IconSheet"));
  assert.deepEqual(sheets(), []);
  await page.evaluate(() => window.draw(["van", "van"]));
  await page.locator("#icons mask").first().waitFor({ state: "attached" });
  assert.equal(sheets().length, 1);
  const masks = await page
    .locator("#icons mask")
    .evaluateAll((nodes) => nodes.map((el) => el.id));
  assert.equal(new Set(masks).size, 2);
  await page.evaluate(() => window.draw(window.names));
  await page.waitForFunction(
    () =>
      document.querySelectorAll("#icons svg > :first-child").length ===
      window.names.length,
  );
  assert.deepEqual(errors, []);

  // Check the emitted vector geometry against the approved JSX at multiple
  // distances along every path, including subpaths and mask cutouts.
  const source = readFileSync(
    "packages/takt/src/components/IconArtwork.tsx",
    "utf8",
  );
  const original = [...source.matchAll(/\bd="([^"]+)"/g)].map((m) => m[1]);
  const emitted = readFileSync(
    "packages/takt/dist/components/IconArtwork.js",
    "utf8",
  );
  const compact = [...emitted.matchAll(/\bd: "([^"]+)"/g)].map((m) => m[1]);
  assert(original.length > 100);
  assert.equal(compact.length, original.length);
  const mismatch = await page.evaluate(
    ([before, after]) => {
      function path(d) {
        const shape = document.createElementNS(
          "http://www.w3.org/2000/svg",
          "path",
        );
        shape.setAttribute("d", d);
        return shape;
      }
      return before.findIndex((d, index) => {
        if (d === after[index]) return false;
        const a = path(d),
          b = path(after[index]);
        if (Math.abs(a.getTotalLength() - b.getTotalLength()) > 0.001)
          return true;
        for (let i = 0; i <= 24; i++) {
          const s = (a.getTotalLength() * i) / 24;
          const p = a.getPointAtLength(s),
            q = b.getPointAtLength(s);
          if (Math.hypot(p.x - q.x, p.y - q.y) > 0.001) return true;
        }
        return false;
      });
    },
    [original, compact],
  );
  assert.equal(mismatch, -1, "Changed icon path " + mismatch);

  for (const scheme of ["light", "dark"]) {
    await page
      .locator("#root")
      .evaluate((el, mode) => (el.dataset.scheme = mode), scheme);
    for (const selector of [
      "label",
      "[role=alert]",
      "a",
      "[data-variant=primary]",
      "[data-variant=danger]",
    ]) {
      const node = page.locator(selector);
      for (const hover of [false, true]) {
        if (hover) await node.hover();
        else await page.mouse.move(1200, 700);
        const ratio = await node.evaluate((el) => {
          const color = (value) => {
            const values = value.match(/[\d.]+/g).map(Number);
            return value.startsWith("color(srgb")
              ? values.map((n, i) => (i < 3 ? n * 255 : n))
              : values;
          };
          const luminance = (rgb) =>
            rgb.slice(0, 3).reduce((sum, n, i) => {
              const v = n / 255;
              return (
                sum +
                [0.2126, 0.7152, 0.0722][i] *
                  (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
              );
            }, 0);
          const style = getComputedStyle(el);
          let bg = color(style.backgroundColor);
          if (bg[3] === 0)
            bg = color(
              getComputedStyle(document.getElementById("root")).backgroundColor,
            );
          const fg = color(style.color),
            alpha = fg[3] ?? 1;
          const a = luminance(
              fg.map((n, i) => alpha * n + (1 - alpha) * bg[i]),
            ),
            b = luminance(bg);
          return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
        });
        assert(ratio >= 4.5, `${scheme} ${selector} hover=${hover}: ${ratio}`);
      }
    }
  }
  await page.evaluate(() => window.drawPicker());
  const picker = (name) => page.getByRole("button", { name, exact: true });
  const crew = picker("Crew");
  await crew.waitFor();
  const formValue = () =>
    page.locator("form").evaluate((el) => new FormData(el).get("crew"));
  assert.equal(await formValue(), "a");
  await crew.press("ArrowDown");
  await page.getByRole("listbox").waitFor();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  assert.equal(await formValue(), "c");
  await picker("Reset").click();
  assert.equal(await formValue(), "a");
  assert.equal(await crew.textContent(), "A");
  await picker("Status").click();
  await page.locator(".tk-inline-edit .tk-picker").click();
  await page.getByRole("option", { name: "Done" }).click();
  assert.equal(await page.evaluate(() => window.saved), "done");
  await picker("Unit").click();
  await page.getByRole("option", { name: "cm" }).click();
  assert.equal(await page.evaluate(() => window.unit), "cm");
  assert.equal(await page.locator("select:visible").count(), 0);
  for (const width of [375, 1280]) {
    await page.setViewportSize({ width, height: 800 });
    for (const theme of ["light", "dark"]) {
      await page.evaluate(
        ({ width, theme }) => {
          document.getElementById("root").dataset.scheme = theme;
          window.drawSchedule(width === 375);
        },
        { width, theme },
      );
      await page.getByText("08:30", { exact: true }).waitFor();
      await page.getByText("17:30", { exact: true }).waitFor();
      const survey = picker("Survey 09:00–11:00");
      const repair = picker("Repair 09:00–11:00");
      const box = await survey.boundingBox();
      assert((await repair.boundingBox()).y >= box.y + box.height);
      await survey.click();
      assert.equal(await page.evaluate(() => window.selected), "Survey");
      await page.keyboard.press("Tab");
      assert(await repair.evaluate((el) => el === document.activeElement));
      await page.keyboard.press("Enter");
      assert.equal(await page.evaluate(() => window.selected), "Repair");
      await repair.click();
      assert.equal(
        await page.evaluate(() => document.documentElement.scrollWidth),
        width,
      );
    }
  }
  await picker("Move job from Team A").press("Enter");
  await page.getByRole("menuitem", { name: "Survey" }).press("ArrowRight");
  await page.getByRole("menuitem", { name: "Team B" }).press("Enter");
  assert.deepEqual(await page.evaluate(() => window.assignment), [
    "Survey",
    "b",
  ]);
  assert.deepEqual(errors, []);
  console.log(
    "Verified split icon loading, all drawings, " +
      original.length +
      " paths and control contrast.",
  );
} finally {
  await browser.close();
}
