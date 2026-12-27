// Regenerate the icon set from an approved folder of SVG files.
import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { format, resolveConfig } from "prettier";

export const NAMES = [
  // The mobile app's things and actions
  "alarm-clock",
  "banknote",
  "bar-chart",
  "battery",
  "bell",
  "bolt",
  "book",
  "briefcase",
  "bubble-sparkle",
  "building",
  "calculator",
  "calendar",
  "calendar-clock",
  "camera",
  "camera-switch",
  "car",
  "checklist",
  "circle-alert",
  "circle-check",
  "circle-check-solid",
  "clock",
  "comment",
  "comment-reply",
  "contact-card",
  "contrast",
  "copy",
  "database",
  "document",
  "document-pencil",
  "document-signature",
  "envelope",
  "eye",
  "eye-off",
  "fan",
  "flag",
  "folder",
  "gauge",
  "gear",
  "globe",
  "hammer",
  "hand",
  "hand-coins",
  "heat-pump",
  "history",
  "house",
  "house-signal",
  "image",
  "info",
  "key",
  "lightbulb",
  "lock",
  "log-out",
  "magnifier",
  "map",
  "map-pin",
  "microphone",
  "microphone-off",
  "moon",
  "navigation",
  "package",
  "pause",
  "pencil",
  "people",
  "person",
  "person-x",
  "phone",
  "phone-camera",
  "phone-off",
  "play",
  "plug",
  "pulse",
  "receipt",
  "rocket",
  "ruler",
  "share",
  "shield-check",
  "shop",
  "shower",
  "smartphone",
  "sparkles",
  "speech-bubble",
  "speech-bubble-question",
  "star-solid",
  "sticky-note",
  "stop",
  "sun",
  "thumbs-down",
  "thumbs-up",
  "tiles",
  "trash",
  "tray",
  "upload",
  "van",
  "video-camera",
  "wallbox",
  "wallet",
  "warning",
  "waveform",
  "wifi-off",
  "wrench",
  // Takt's components, layouts and docs
  "blocks",
  "boxes",
  "branch",
  "broadcast",
  "browser",
  "calendar-check",
  "calendar-plus",
  "calendar-range",
  "circle-dot",
  "circuit-board",
  "clipboard",
  "cloud-rain",
  "cloud-sun",
  "code",
  "columns",
  "command",
  "compass",
  "cube",
  "dashboard",
  "documents",
  "door",
  "download",
  "dropdown",
  "filter",
  "hash",
  "hourglass",
  "images",
  "keyboard",
  "layers",
  "link",
  "list",
  "magnifier-minus",
  "magnifier-plus",
  "monitor",
  "newspaper",
  "palette",
  "panel-right",
  "paper-plane",
  "person-standing",
  "pointer-click",
  "route",
  "rows",
  "shapes",
  "signal",
  "signpost",
  "sliders",
  "solar-panel",
  "solar-panel-landscape",
  "solar-panel-portrait",
  "square-plus",
  "star",
  "storage-box",
  "table",
  "tag",
  "task",
  "template",
  "terminal",
  "text-area",
  "text-field",
  "timeline",
  "toggle",
  "warehouse",
  "wind",
];

// Preserve existing icon names.
const ALIASES = {
  alert: "circle-alert",
  appearance: "contrast",
  cable: "plug",
  "calendar-day": "calendar",
  chart: "bar-chart",
  chat: "comment",
  check: "circle-check",
  "check-filled": "circle-check-solid",
  "cloud-off": "wifi-off",
  compose: "pencil",
  device: "smartphone",
  directions: "navigation",
  "ev-charger": "wallbox",
  grid: "tiles",
  "hang-up": "phone-off",
  heat: "heat-pump",
  home: "house",
  inbox: "tray",
  language: "globe",
  location: "map-pin",
  mail: "envelope",
  message: "speech-bubble",
  mic: "microphone",
  "mic-off": "microphone-off",
  money: "banknote",
  note: "sticky-note",
  offline: "wifi-off",
  "person-off": "person-x",
  photo: "image",
  question: "speech-bubble-question",
  reply: "comment-reply",
  search: "magnifier",
  settings: "gear",
  shield: "shield-check",
  "sign-out": "log-out",
  signature: "document-signature",
  "smart-home": "house-signal",
  "star-filled": "star-solid",
  store: "shop",
  video: "video-camera",
};

const ROOT = resolve(import.meta.dirname, "..");
const OUT = resolve(ROOT, "packages/takt/src/components/IconArtwork.tsx");

/** One icon's SVG as a JSX fragment; mask ids get the instance's `id` in front. */
export function jsxOf(name, svg) {
  const body = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, "")
    .replace(/<\/svg>\s*$/, "")
    .trim();
  let masked = false;
  const jsx = body.replace(
    /<(\/?)([a-zA-Z]+)((?:\s+[a-zA-Z:-]+="[^"]*")*)\s*(\/?)>/g,
    (_, close, tag, attributes, selfClosing) => {
      if (close) return `</${tag}>`;
      const props = [...attributes.matchAll(/([a-zA-Z:-]+)="([^"]*)"/g)].map(
        ([, key, value]) => {
          const prop = key.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
          if (tag === "mask" && key === "id") {
            masked = true;
            return `id={id + ${JSON.stringify("-" + value)}}`;
          }
          const url = /^url\(#(.+)\)$/.exec(value);
          if (url)
            return `${prop}={"url(#" + id + ${JSON.stringify("-" + url[1] + ")")}}`;
          return `${prop}=${JSON.stringify(value)}`;
        },
      );
      return `<${tag}${props.map((p) => " " + p).join("")}${selfClosing ? " />" : ">"}`;
    },
  );
  if (/[<>]/.test(jsx.replace(/<\/?[a-zA-Z][^<>]*>/g, "")))
    throw new Error(`${name}: markup the converter can't read`);
  return `${JSON.stringify(name)}: (${masked ? "id: string" : ""}) => (<>${jsx}</>),`;
}

export async function render(from) {
  const icons = [...NAMES]
    .sort()
    .map((name) =>
      jsxOf(name, readFileSync(resolve(from, name + ".svg"), "utf8")),
    );
  const source = [
    "// Generated by ci/icons.mjs from HopHop's brand icons on their 16 × 16 grid.",
    "// Add new SVG names to NAMES, then regenerate this file with",
    "// `pnpm icons --from <svg-directory>`. Mask IDs are scoped per instance.",
    "export const brand = {",
    ...icons,
    "};",
    "",
    "export const aliases = " + JSON.stringify(ALIASES, null, 2) + " as const;",
    "",
  ].join("\n");
  return format(source, { ...(await resolveConfig(OUT)), filepath: OUT });
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const flag = process.argv.indexOf("--from");
  if (flag === -1 || !process.argv[flag + 1])
    throw Error("Usage: pnpm icons --from <svg-directory>");
  const from = resolve(process.argv[flag + 1]);
  for (const alias of Object.values(ALIASES))
    if (!NAMES.includes(alias))
      throw new Error(`alias target ${alias} is not in NAMES`);
  writeFileSync(OUT, await render(from));
  console.log(`Wrote ${NAMES.length} HopHop icons from ${from} to ${OUT}`);
}
