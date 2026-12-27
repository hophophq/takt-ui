import "./build-icons.mjs";
import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
await mkdir("dist/fonts", { recursive: true });
for (const name of ["Inter.woff2", "Inter-LICENSE.txt"])
  await copyFile("src/fonts/" + name, "dist/fonts/" + name);
const styles = await Promise.all(
  ["tokens", "theme"].map((name) => readFile("src/" + name + ".css", "utf8")),
);
await writeFile("dist/tokens.css", styles[0]);
const css = styles.join("\n");
const fonts = await readFile("src/fonts.css", "utf8");
await writeFile("dist/styles.css", fonts + "\n" + css);
await writeFile("dist/styles-no-fonts.css", css);
