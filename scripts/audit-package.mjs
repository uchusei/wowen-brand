/**
 * Installs the packed design system in an empty application and compiles every code example from the guidelines
 * against it. This is what a new WOWEN application meets, without anything from this repository.
 */
import { execFile } from "node:child_process";
import { mkdir, mkdtemp, rm, symlink, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { promisify } from "node:util";
import { chromium } from "@playwright/test";
import { componentExamples } from "../lib/component-examples.ts";
import { navigationGroups } from "../lib/navigation.ts";
import { packageFile } from "../lib/package.ts";

const run = promisify(execFile);
const root = process.cwd();
const examples = Object.entries(componentExamples).flatMap(([component, list]) => list.map((example) => ({ component, ...example })));
const publishedComponents = navigationGroups.find(({ label }) => label === "Components").items.filter(({ href }) => href);
if (Object.keys(componentExamples).length !== publishedComponents.length) throw new Error("Every component page needs code in lib/component-examples.ts");

const app = await mkdtemp(join(tmpdir(), "wowen-package-"));
try {
  const folder = join(app, "node_modules", "@wowen", "design-system");
  await mkdir(folder, { recursive: true });
  await run("tar", ["-xzf", resolve(root, "public", "downloads", packageFile), "-C", folder, "--strip-components", "1"]);
  for (const name of ["react", "react-dom", "@types"]) await symlink(resolve(root, "node_modules", name), join(app, "node_modules", name));

  await Promise.all(examples.map(({ code }, index) => {
    const [imports, ...markup] = code.split("\n\n");
    return writeFile(join(app, `example-${index}.tsx`), `${imports}\n\nexport const example = <>\n${markup.join("\n\n")}\n</>;\n`);
  }));
  await writeFile(join(app, "render.mjs"), [
    'import { createElement } from "react";',
    'import { renderToStaticMarkup } from "react-dom/server";',
    'import { writeFileSync } from "node:fs";',
    'import { Button, Calendar, RangeCalendar, TextArea, TextField } from "@wowen/design-system";',
    'import { ArrowRight } from "@wowen/design-system/icons";',
    'const html = renderToStaticMarkup(createElement(Button, { as: "a", href: "/" }, "Continue", createElement(ArrowRight))) + renderToStaticMarkup(createElement(Calendar));',
    'if (!html.includes(\'class="button-primary text-button-14"\') || !html.includes("<svg") || !html.includes("calendar-pending")) throw new Error(html.slice(0, 400));',
    'if (!import.meta.resolve("@wowen/design-system/styles.css").endsWith("/styles/index.css")) throw new Error("The stylesheet is not exported");',
    'const page = [TextField, TextArea].map((Field) => createElement(Field, { label: "Name", key: Field.name })).concat(createElement(RangeCalendar, { key: "range", presets: [{ label: "Week", start: "2026-10-05", end: "2026-10-11" }] }));',
    'const link = \'<link rel="stylesheet" href="node_modules/@wowen/design-system/styles/index.css">\';',
    'writeFileSync("index.html", `<!doctype html><html data-theme="light"><head>${link}</head><body class="text-copy-16">${renderToStaticMarkup(createElement("main", null, page))}</body></html>`);',
  ].join("\n"));
  await writeFile(join(app, "package.json"), '{ "type": "module" }');
  await writeFile(join(app, "tsconfig.json"), JSON.stringify({
    compilerOptions: { strict: true, noEmit: true, skipLibCheck: true, module: "esnext", moduleResolution: "bundler", target: "es2022", lib: ["dom", "es2022"], jsx: "react-jsx", types: [] },
    include: ["*.tsx"],
  }));

  await Promise.all([
    run(process.execPath, [resolve(root, "node_modules", "typescript", "bin", "tsc"), "--project", app]).catch(({ stdout }) => {
      throw new Error(`A code example does not compile:\n${stdout}\n${examples.map(({ component, label }, index) => `example-${index}: ${component}, ${label}`).join("\n")}`);
    }),
    run(process.execPath, ["render.mjs"], { cwd: app }),
  ]);

  // Without the website's own CSS, so that nothing the package needs can hide there.
  const browser = await chromium.launch({ executablePath: process.env.WOWEN_CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" });
  try {
    for (const width of [1000, 390]) {
      const page = await browser.newPage({ viewport: { width, height: 800 } });
      await page.goto(pathToFileURL(join(app, "index.html")).href);
      await page.evaluate(() => document.fonts.ready);
      const result = await page.evaluate(() => {
        const right = (selector) => document.querySelector(selector).getBoundingClientRect().right;
        return {
          overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
          fieldsFit: [...document.querySelectorAll(".form-control")].every((field) => field.getBoundingClientRect().right <= right("main")),
          calendarFits: right(".calendar-navigation") <= right(".calendar-with-presets"),
          font: [...document.fonts].some(({ family, status }) => family.includes("Geist") && !family.includes("Fallback") && status === "loaded"),
          background: getComputedStyle(document.body).backgroundColor,
        };
      });
      if (result.overflow > 0 || !result.fieldsFit || !result.calendarFits || !result.font || result.background !== "rgb(250, 250, 250)") {
        throw new Error(`The package does not look right on its own at ${width} px: ${JSON.stringify(result)}`);
      }
    }
  } finally {
    await browser.close();
  }
} finally {
  await rm(app, { recursive: true, force: true });
}

console.log(`Package verified: ${packageFile} installs on its own and all ${examples.length} component examples compile against it.`);
