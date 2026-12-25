import { readFile, readdir } from "node:fs/promises";
import { relative, resolve } from "node:path";
import { pageLayout, proximity, radiusScale, spacingScale } from "../lib/layout-tokens.ts";
import { greenScale, neutralScale, primaryColors, syntaxColors } from "../lib/palette.ts";

const stylesDirectory = resolve(process.cwd(), "app", "styles");
const css = (await Promise.all((await readdir(stylesDirectory)).sort().map((file) => readFile(resolve(stylesDirectory, file), "utf8")))).join("\n");
const tokens = await readFile(resolve(process.cwd(), "design-system", "styles", "tokens.css"), "utf8");
const siteTokens = await readFile(resolve(process.cwd(), "app", "site-tokens.css"), "utf8");
const typography = await readFile(resolve(process.cwd(), "design-system", "styles", "typography.css"), "utf8");
const componentStyles = await readFile(resolve(process.cwd(), "design-system", "styles", "components.css"), "utf8");
const baseStyles = await readFile(resolve(process.cwd(), "design-system", "styles", "base.css"), "utf8");
const implementationCss = `${css}\n${baseStyles}\n${componentStyles}`;
const sourcePaths = (await Promise.all(["app", "components", "design-system/src"].map(async (directory) => (
  (await readdir(resolve(process.cwd(), directory), { recursive: true }))
    .filter((path) => /\.(?:ts|tsx)$/.test(path) && !path.includes("generated"))
    .map((path) => resolve(process.cwd(), directory, path))
)))).flat();
const sources = await Promise.all(sourcePaths.map(async (path) => ({ file: relative(process.cwd(), path), text: await readFile(path, "utf8") })));
const componentExamples = await readFile(resolve(process.cwd(), "lib", "component-examples.ts"), "utf8");
const source = [...sources.map(({ text }) => text), componentExamples].join("\n");

const publicDeclarations = [...tokens.matchAll(/^\s*(--[a-z0-9-]+):/gim)].map(([, name]) => name);
const siteDeclarations = [...siteTokens.matchAll(/^\s*(--[a-z0-9-]+):/gim)].map(([, name]) => name);
if (publicDeclarations.some((name) => !name.startsWith("--wowen-"))) {
  throw new Error("Token policy failed: every public token must use the --wowen-* namespace.");
}
if (siteDeclarations.some((name) => !name.startsWith("--site-")) || typography.includes("var(--site-") || componentStyles.includes("var(--site-")) {
  throw new Error("Token policy failed: guideline-only tokens must use --site-* and may not leak into public typography or components.");
}
if (typography.includes("font-variant-numeric")) {
  throw new Error("Typography policy failed: undocumented numeric variants may not be attached to a published text class.");
}
if ((typography.match(/letter-spacing: normal;/g) ?? []).length !== 3) {
  throw new Error("Typography policy failed: button, label, and copy classes must declare normal letter spacing explicitly.");
}
const textClassPattern = /\btext-(?:heading|button|label|copy|color|font|weight)-[a-z0-9-]*[a-z0-9]\b/g;
const definedTextClasses = new Set([...typography.matchAll(/\.(text-(?:heading|button|label|copy|color|font|weight)-[a-z0-9-]*[a-z0-9])/g)].map((match) => match[1]));
const referencedTextClasses = new Set(source.match(textClassPattern) ?? []);
const undefinedTextClasses = [...referencedTextClasses].filter((className) => !definedTextClasses.has(className));
if (undefinedTextClasses.length > 0) {
  throw new Error(`Typography policy failed: source references undefined text classes: ${undefinedTextClasses.join(", ")}`);
}

const staticClassNames = [...source.matchAll(/className="([^"]*)"/g)].map(([, className]) => className.trim());
const duplicateClassLists = staticClassNames.filter((className) => {
  const classes = className.split(/\s+/).filter(Boolean);
  return new Set(classes).size !== classes.length;
});
const invalidColorOverrides = staticClassNames.filter((className) => (
  /\btext-(?:copy|heading)-[a-z0-9-]+\b/.test(className) && /\btext-color-[a-z0-9-]+\b/.test(className)
));
const invalidHeadingElements = [...source.matchAll(/<h[1-6]\b[^>]*>/g)]
  .map(([element]) => element)
  .filter((element) => !/\btext-heading-[a-z0-9-]+\b/.test(element));
const copyControls = [...source.matchAll(/<(?:button|input|select|textarea)\b[^>]*\btext-copy-[a-z0-9-]+\b[^>]*>/g)]
  .map(([element]) => element);

if (duplicateClassLists.length > 0) {
  throw new Error(`Typography policy failed: duplicate utility classes found in ${duplicateClassLists.join(" | ")}`);
}
if (invalidColorOverrides.length > 0) {
  throw new Error(`Typography policy failed: copy and heading roles own their colors and may not use a text-color override: ${invalidColorOverrides.join(" | ")}`);
}
if (invalidHeadingElements.length > 0) {
  throw new Error(`Typography policy failed: every h1-h6 element must use a text-heading class: ${invalidHeadingElements.join(" | ")}`);
}
if (copyControls.length > 0) {
  throw new Error(`Typography policy failed: interactive controls must use button or label styles, not copy styles: ${copyControls.join(" | ")}`);
}

const ruleBlockFor = (stylesheet, selector) => {
  const start = stylesheet.indexOf(selector);
  const end = stylesheet.indexOf("}", start);
  return start === -1 || end === -1 ? "" : stylesheet.slice(start, end + 1);
};
const headingBaseRule = ruleBlockFor(typography, ".text-heading-72,");
const copyBaseRule = ruleBlockFor(typography, ".text-copy-24,");
if (
  !headingBaseRule.includes("color: var(--wowen-text-primary);") ||
  headingBaseRule.includes("--wowen-text-secondary") ||
  !copyBaseRule.includes("color: var(--wowen-text-secondary);") ||
  copyBaseRule.includes("--wowen-text-primary")
) {
  throw new Error("Typography policy failed: headings must own Primary and copy must own Secondary in the shared typography stylesheet.");
}

const duplicateDeclarations = [...implementationCss.matchAll(/([^{}]+)\{([^{}]*)\}/g)].flatMap((match) => {
  const selector = match[1].trim().split("\n").at(-1)?.trim() ?? "unknown selector";
  const properties = [...match[2].matchAll(/^\s*([a-z-]+)\s*:/gim)].map((property) => property[1]);
  const duplicates = [...new Set(properties.filter((property, index) => properties.indexOf(property) !== index))];
  return duplicates.map((property) => `${selector}: ${property}`);
});
if (duplicateDeclarations.length > 0) {
  throw new Error(`Cleanup policy failed: duplicate CSS declarations found: ${duplicateDeclarations.join(", ")}`);
}
if (!siteTokens.trimStart().startsWith("/* Internal layout tokens") || !siteTokens.includes("\nhtml {")) {
  throw new Error("Token policy failed: guideline-only tokens must be scoped to html, not a second :root block.");
}
if ((tokens.match(/^:root\s*\{/gm) ?? []).length !== 1 || /^:root\s*\{/m.test(siteTokens)) {
  throw new Error("Token policy failed: the public WOWEN token sheet must contain the only plain :root block.");
}

const forbiddenColor = /#[\da-f]{3,8}\b|\brgba?\(|\bhsla?\(/gi;
const matches = implementationCss.match(forbiddenColor) ?? [];
const rawDimension = /(?:^|[\s:(,])-?(?:\d*\.)?\d+(?:px|rem|ms|deg|vh|vw)\b/i;
const rawDimensionLines = implementationCss
  .split("\n")
  .map((line, index) => ({ line, number: index + 1 }))
  .filter(({ line }) => rawDimension.test(line) && !line.trimStart().startsWith("@media"));
const localTypographyLines = implementationCss
  .split("\n")
  .map((line, index) => ({ line: line.trim(), number: index + 1 }))
  .filter(({ line }) => /^(?:font-family|font-size|font-weight|font-style|line-height|letter-spacing)\s*:/.test(line));
const implicitDocumentSelectors = [".doc-intro h1", ".doc-intro p", ".guideline-copy h2", ".guideline-copy p"]
  .filter((selector) => css.includes(`${selector} {`));

if (matches.length > 0) {
  throw new Error(
    `Token policy failed: app/styles contains raw color values: ${[...new Set(matches)].join(", ")}`,
  );
}

if (rawDimensionLines.length > 0) {
  throw new Error(
    `Token policy failed: app/styles contains raw dimensions outside media queries on lines ${rawDimensionLines
      .map(({ number }) => number)
      .join(", ")}`,
  );
}

if (localTypographyLines.length > 0) {
  throw new Error(
    `Typography policy failed: app/styles must not redefine published type metrics; found declarations on lines ${localTypographyLines
      .map(({ number }) => number)
      .join(", ")}`,
  );
}

if (implicitDocumentSelectors.length > 0) {
  throw new Error(
    `Typography policy failed: shared document elements require explicit layout classes; found ${implicitDocumentSelectors.join(", ")}`,
  );
}

const requiredLightCodeTokens = {
  "--wowen-code-background": "--wowen-neutral-000",
  "--wowen-code-border": "--wowen-neutral-200",
  "--wowen-code-foreground": "--wowen-neutral-900",
  "--wowen-code-tag": "--wowen-syntax-violet-700",
  "--wowen-code-attribute": "--wowen-syntax-blue-700",
  "--wowen-code-string": "--wowen-syntax-berry-700",
  "--wowen-code-punctuation": "--wowen-neutral-500",
  "--wowen-code-line-number": "--wowen-neutral-500",
  "--wowen-code-control-background": "--wowen-neutral-050",
  "--wowen-code-control-foreground": "--wowen-neutral-900",
  "--wowen-code-control-hover": "--wowen-neutral-100",
};

const requiredDarkCodeTokens = {
  "--wowen-code-background": "--wowen-neutral-900",
  "--wowen-code-border": "--wowen-neutral-700",
  "--wowen-code-foreground": "--wowen-neutral-000",
  "--wowen-code-tag": "--wowen-syntax-violet-300",
  "--wowen-code-attribute": "--wowen-syntax-blue-300",
  "--wowen-code-string": "--wowen-syntax-berry-300",
  "--wowen-code-punctuation": "--wowen-neutral-400",
  "--wowen-code-line-number": "--wowen-neutral-400",
  "--wowen-code-control-background": "--wowen-neutral-800",
  "--wowen-code-control-foreground": "--wowen-neutral-100",
  "--wowen-code-control-hover": "--wowen-neutral-700",
};

const blockFor = (selector) => {
  const start = `\n${tokens}`.indexOf(`\n${selector} {`);
  const end = tokens.indexOf("\n}", start);
  return start === -1 || end === -1 ? "" : tokens.slice(start, end);
};

const root = blockFor(":root");
const lightTheme = blockFor(':root,\n[data-theme="light"]');
const darkTheme = blockFor('[data-theme="dark"]');
for (const { token, value } of [...spacingScale, ...proximity, ...pageLayout, ...radiusScale]) {
  if (!tokens.includes(`${token}: ${value};`)) throw new Error(`Token policy failed: ${token} must be ${value}, as in lib/layout-tokens.ts.`);
}
for (const { token, value } of [...primaryColors, ...neutralScale, ...greenScale, ...syntaxColors]) {
  if (!root.includes(`${token}: ${value.toLowerCase()};`)) {
    throw new Error(`Token policy failed: ${token} must be ${value}, as in lib/palette.ts.`);
  }
}
const themeTokens = (block) => [...block.matchAll(/^\s*(--wowen-[\w-]+):/gm)].map(([, name]) => name).sort().join();
if (themeTokens(lightTheme) !== themeTokens(darkTheme)) {
  throw new Error("Token policy failed: the light and dark themes must define exactly the same roles.");
}
const hasSingleHeadingTrackingToken = (
  root.includes("--wowen-letter-spacing-heading: 0rem;") &&
  (tokens.match(/--wowen-letter-spacing-heading:/g) ?? []).length === 1
);
const hasExactCodeTokens = (block, expected) => Object.entries(expected).every(
  ([token, paletteToken]) => block.includes(`${token}: var(${paletteToken});`),
);

if (
  tokens.includes("--ds-code-") ||
  !hasExactCodeTokens(lightTheme, requiredLightCodeTokens) ||
  !hasExactCodeTokens(darkTheme, requiredDarkCodeTokens) ||
  !hasSingleHeadingTrackingToken ||
  Object.keys(requiredLightCodeTokens).some(
    (token) => tokens.match(new RegExp(`${token}:`, "g"))?.length !== 2,
  )
) {
  throw new Error("Token policy failed: light and dark code blocks must use their exact WOWEN palette mappings.");
}

if (Object.keys(requiredLightCodeTokens).some((token) => !css.includes(`var(${token})`))) {
  throw new Error("Token policy failed: the shared code block must consume every WOWEN code token.");
}

const failures = [];
for (const { file, text } of sources) {
  if (/\sstyle=\{/.test(text)) failures.push(`${file} has an inline style. Use a class from the design system.`);
  if (file.endsWith(".tsx") && /["'`]#[\da-f]{6}["'`]/i.test(text)) failures.push(`${file} has a hard-coded color. Use lib/palette.ts or a token.`);
}
if (/\sstyle=/.test(componentExamples)) failures.push("lib/component-examples.ts teaches an inline style.");

const classesIn = (stylesheet) => new Set([...stylesheet.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/\.([a-z][\w-]*)/gi)].map(([, name]) => name));
const siteClasses = classesIn(css);
const publishedClasses = new Set([...classesIn(componentStyles), ...classesIn(typography)]);
// The website gets its components from the package, like every other application. These classes are for markup without a component.
const sharedClasses = new Set(["surface", "visually-hidden", "form-label", "icon"]);
const packageClasses = [...classesIn(componentStyles)].filter((name) => !sharedClasses.has(name));
for (const { file, text } of sources.filter(({ file }) => !file.startsWith("design-system"))) {
  const names = [...text.matchAll(/className=(?:"([^"]*)"|\{`([^`]*)`\})/g)].flatMap(([, plain, template]) => (plain ?? template).split(/\s+/));
  const copied = names.filter((name) => packageClasses.includes(name));
  if (copied.length > 0) failures.push(`${file} builds a component by hand (${copied.join(", ")}). Import it from @wowen/design-system.`);
}
const packageSource = sources.filter(({ file }) => file.startsWith("design-system")).map(({ text }) => text).join("\n");
const packagePrefixes = [...packageSource.matchAll(/`([a-z][\w-]*-)\$\{/g)].map(([, prefix]) => prefix);
for (const name of classesIn(componentStyles)) {
  if (!new RegExp(`\\b${name}(?![\\w-])`).test(source) && !packagePrefixes.some((prefix) => name.startsWith(prefix))) failures.push(`components.css styles .${name}, which no component uses.`);
}
const libSource = (await Promise.all((await readdir(resolve(process.cwd(), "lib"))).map((file) => readFile(resolve(process.cwd(), "lib", file), "utf8")))).join("\n");
const usedText = `${source}\n${libSource}`;
// Some names end in a variable, such as color-scale-swatches-${count}.
const prefixes = [...usedText.matchAll(/([a-z][\w-]*-)\$\{/g)].map(([, prefix]) => prefix);
for (const name of siteClasses) {
  if (!new RegExp(`\\b${name}(?![\\w-])`).test(usedText) && !prefixes.some((prefix) => name.startsWith(prefix))) failures.push(`app/styles styles .${name}, which nothing uses.`);
}
for (const name of new Set(staticClassNames.flatMap((names) => names.split(/\s+/)).filter(Boolean))) {
  if (!siteClasses.has(name) && !publishedClasses.has(name)) failures.push(`The class ${name} is used but has no style.`);
}
if (failures.length > 0) throw new Error(`Style policy failed:\n${failures.join("\n")}`);

console.log("Token policy passed: component CSS contains no raw colors, dimensions, or local typography metrics.");
