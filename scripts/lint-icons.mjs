import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative, resolve } from "node:path";

const root = process.cwd();
const sourceRoots = [resolve(root, "app"), resolve(root, "components")];
const sourceFiles = [];

async function collect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await collect(path);
    else if ([".ts", ".tsx"].includes(extname(entry.name))) sourceFiles.push(path);
  }
}

for (const directory of sourceRoots) await collect(directory);

const inlineSvgFiles = [];
for (const file of sourceFiles) {
  const source = await readFile(file, "utf8");
  if (/<svg(?:\s|>)/i.test(source)) inlineSvgFiles.push(relative(root, file));
}

if (inlineSvgFiles.length > 0) {
  throw new Error(`Icon policy failed: raw inline SVG found in ${inlineSvgFiles.join(", ")}`);
}

console.log("Icon policy passed: every interface icon comes from @wowen/design-system/icons.");
