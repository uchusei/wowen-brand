/**
 * Builds dist/: compiled components with types, one module per icon, and the Geist font files.
 * One module per icon lets every bundler leave out the icons that an application does not use.
 */
import { execFile } from "node:child_process";
import { copyFile, mkdir, rm, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";
import { geistIcons, renderIcon } from "./render-icon.mjs";

const root = dirname(fileURLToPath(import.meta.url));
const generated = resolve(root, "src", "icons", "generated");
const dist = resolve(root, "dist");
const require = createRequire(import.meta.url);
/** Neither package exposes its package.json, so the folder is taken from the address of a module inside it. */
const packageFolder = (name, module = name) => {
  const folder = join("node_modules", name);
  const path = require.resolve(module);
  return path.slice(0, path.lastIndexOf(folder) + folder.length);
};

const reactName = (attribute) => attribute.replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());

/** Turns the SVG inside an icon into createElement calls. IDs get the icon's name, so that two icons never share one. */
function artworkSource(markup, name) {
  const ids = [...markup.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id);
  const unique = ids.reduce((text, id) => text.replaceAll(`"${id}"`, `"${name}-${id}"`).replaceAll(`#${id})`, `#${name}-${id})`), markup);
  const inner = unique.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/<title>[^<]*<\/title>/, "");
  let depth = 0;
  let source = "";
  for (const [, closing, tag, attributes, selfClosing] of inner.matchAll(/<(\/?)([a-zA-Z]+)([^>]*?)(\/?)>/g)) {
    if (closing) {
      depth -= 1;
      source += "), ";
      continue;
    }
    const props = Object.fromEntries([...attributes.matchAll(/([\w:-]+)="([^"]*)"/g)].map(([, attribute, value]) => [reactName(attribute), value]));
    source += `createElement(${JSON.stringify(tag)}, ${JSON.stringify(props)}, `;
    if (selfClosing) source += "), ";
    else depth += 1;
  }
  if (depth !== 0) throw new Error(`The artwork of ${name} is not well formed`);
  return `createElement(Fragment, null, ${source})`;
}

await rm(generated, { recursive: true, force: true });
await rm(dist, { recursive: true, force: true });
await mkdir(generated, { recursive: true });
await mkdir(join(dist, "fonts"), { recursive: true });

await Promise.all(geistIcons.map(async ([name, Icon]) => {
  const markup = renderIcon(name, Icon);
  const viewBox = markup.match(/viewBox="([^"]+)"/)[1];
  await writeFile(join(generated, `${name}.ts`), [
    'import { createElement, Fragment } from "react";',
    'import { createIcon } from "../icon.js";',
    "",
    `export const ${name} = /* @__PURE__ */ createIcon(${JSON.stringify(name)}, ${JSON.stringify(viewBox)}, /* @__PURE__ */ ${artworkSource(markup, name)});`,
    "",
  ].join("\n"));
}));
await writeFile(join(generated, "index.ts"), `${geistIcons.map(([name]) => `export { ${name} } from "./${name}.js";`).join("\n")}\n`);

await promisify(execFile)(process.execPath, [require.resolve("typescript/bin/tsc"), "--project", root]).catch(({ stdout }) => {
  throw new Error(`The components do not compile:\n${stdout}`);
});

const geist = packageFolder("geist", "geist/font/sans");
const fonts = join(geist, "dist", "fonts");
await copyFile(join(fonts, "geist-sans", "Geist-Variable.woff2"), join(dist, "fonts", "geist.woff2"));
await copyFile(join(fonts, "geist-sans", "Geist-Italic[wght].woff2"), join(dist, "fonts", "geist-italic.woff2"));
await copyFile(join(fonts, "geist-mono", "GeistMono-Variable.woff2"), join(dist, "fonts", "geist-mono.woff2"));
await copyFile(join(geist, "LICENSE.txt"), join(dist, "fonts", "LICENSE.txt"));
await copyFile(join(packageFolder("geist-icons"), "licence"), join(dist, "icons", "LICENSE.txt"));

console.log(`Built @wowen/design-system with ${geistIcons.length} icons.`);
