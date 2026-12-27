import test from "node:test";
import assert from "node:assert/strict";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Vehicle } from "@hophop-ai/takt";

const draw = (props) => renderToStaticMarkup(createElement(Vehicle, props));
const types = [
  "van",
  "car",
  "pickup",
  "truck",
  "forklift",
  "excavator",
  "bulldozer",
];
test("Vehicle draws distinct fleet and machinery silhouettes with the same paint", () => {
  const shapes = types.map((type) =>
    draw({ type, color: "blue" }).replace(/data-vehicle="[^"]+"/, ""),
  );
  assert.equal(new Set(shapes).size, types.length);
  for (const shape of shapes) assert.match(shape, /--tk-tag-blue-solid/);
});
test("construction machinery keeps caller paint, rotation and accessible names", () => {
  for (const type of ["forklift", "excavator", "bulldozer"]) {
    const markup = draw({
      type,
      color: "#d8a43b",
      heading: 270,
      size: 96,
      label: type,
    });
    assert.match(markup, new RegExp(`role="img" aria-label="${type}"`));
    assert.match(markup, /color="#d8a43b"/);
    assert.match(markup, /width="96" height="96"/);
    assert.match(markup, /rotate\(270 50 50\)/);
    assert.doesNotMatch(markup, /aria-hidden="true"|undefined|NaN/);
    assert.match(draw({ type }), /aria-hidden="true"/);
  }
});
test("vehicles and machines keep gradient references scoped to each marker", () => {
  const markup = renderToStaticMarkup(
    createElement(
      "div",
      null,
      ...types.map((type) => createElement(Vehicle, { type, key: type })),
    ),
  );
  const ids = [...markup.matchAll(/id="([^"]+)"/g)].map((match) => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, reference] of markup.matchAll(/url\(#([^\)]+)\)/g)) {
    assert(ids.includes(reference), `Unresolved paint gradient: ${reference}`);
  }
});
test("Vehicle supports custom paint, headings and named or decorative markers", () => {
  const labeled = draw({
    label: "Crew 1",
    color: "#123456",
    size: 65,
    heading: 90,
  });
  assert.match(labeled, /role="img" aria-label="Crew 1"/);
  assert.match(labeled, /color="#123456"/);
  assert.match(labeled, /width="65"/);
  assert.match(labeled, /rotate\(90 50 50\)/);
  const fallback = draw({ size: -1, heading: NaN });
  assert.match(fallback, /aria-hidden="true"/);
  assert.match(fallback, /data-vehicle="van"/);
  assert.match(fallback, /width="48"/);
  assert.doesNotMatch(fallback, /NaN/);
});
