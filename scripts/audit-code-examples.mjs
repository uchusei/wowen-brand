import { access } from "node:fs/promises";
import { resolve } from "node:path";
import { chromium } from "@playwright/test";

const origin = process.argv[2] ?? "http://127.0.0.1:3100";
const executablePath = process.env.WOWEN_CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const routes = [
  { path: "logotypes", count: 7, required: ["<img", "/brand/wowen-logo.svg", "rel=\"icon\""] },
  { path: "introduction", count: 3, required: ["npm install https://", "@wowen/design-system/styles.css", "data-theme=\"light\"", "from \"@wowen/design-system/icons\""] },
  { path: "typography", count: 4, required: ["@wowen/design-system/styles.css", "text-heading-40", "data-theme=\"dark\"", "text-link"] },
  { path: "icons", count: 2, required: ["npm install https://", "from \"@wowen/design-system/icons\""] },
  { path: "inputs", count: 2, required: ["TextField", "TextArea", "Select", "Checkbox", "Radio", "Switch"] },
  { path: "badge-and-pill", count: 1, required: ["<Badge", "<Pill"] },
  { path: "banner", count: 1, required: ["<Banner", "aria-label=\"Announcement\""] },
  { path: "breadcrumbs", count: 1, required: ["<Breadcrumbs", "items="] },
  { path: "button", count: 1, required: ["<Button", "Save changes"] },
  { path: "calendar", count: 2, required: ["<Calendar", "<RangeCalendar", "onValueChange"] },
  { path: "loading-dots", count: 1, required: ["<LoadingDots />", "aria-live=\"polite\""] },
];

await access(executablePath);

for (const file of [
  "wowen-logo.svg",
  "wowen-icon-and-logo.svg",
  "wowen-icon.svg",
  "wowen-w-icon.svg",
  "wowen-logo-tech.svg",
  "wowen-logo-legacy.svg",
]) {
  await access(resolve(process.cwd(), "public", "downloads", file));
}

const browser = await chromium.launch({ executablePath, headless: true });
try {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    permissions: ["clipboard-read", "clipboard-write"],
  });
  const page = await context.newPage();

  for (const route of routes) {
    await page.goto(`${origin}/${route.path}/`, { waitUntil: "networkidle" });
    const blocks = page.locator(".code-snippet");
    if (await blocks.count() !== route.count) {
      throw new Error(`${route.path}: expected ${route.count} necessary code examples, received ${await blocks.count()}`);
    }

    const examples = await blocks.evaluateAll((elements) => elements.map((element) => {
      const button = element.querySelector(".code-copy-button");
      const pre = element.querySelector("pre");
      const code = [...element.querySelectorAll(".code-line-content")]
        .map((line) => line.textContent === "\u00a0" ? "" : line.textContent ?? "")
        .join("\n");
      return {
        buttonLabel: button?.getAttribute("aria-label") ?? "",
        buttonHeight: button ? getComputedStyle(button).height : "",
        buttonOpacity: button ? getComputedStyle(button).opacity : "",
        buttonTransitionDuration: button ? getComputedStyle(button).transitionDuration : "",
        buttonWidth: button ? getComputedStyle(button).width : "",
        exampleLabel: pre?.getAttribute("aria-label") ?? "",
        liveRegion: button?.querySelector('[role="status"]')?.getAttribute("aria-live") ?? "",
        code,
      };
    }));

    if (examples.some(({ buttonHeight, buttonLabel, buttonOpacity, buttonTransitionDuration, buttonWidth, exampleLabel, liveRegion, code }) => (
      !buttonLabel.startsWith("Copy ") ||
      buttonHeight !== "32px" ||
      buttonOpacity !== "1" ||
      buttonTransitionDuration !== "0s" ||
      buttonWidth !== "32px" ||
      !exampleLabel.endsWith(" code example") ||
      liveRegion !== "assertive" ||
      code.trim().length === 0 ||
      /\b(?:TODO|placeholder)\b|example\.com/i.test(code)
    ))) {
      throw new Error(`${route.path}: a code example is empty, mislabeled, or contains placeholder content: ${JSON.stringify(examples)}`);
    }

    const combined = examples.map(({ code }) => code).join("\n");
    for (const required of route.required) {
      if (!combined.includes(required)) throw new Error(`${route.path}: code examples are missing ${required}`);
    }

    for (let index = 0; index < examples.length; index += 1) {
      const button = blocks.nth(index).locator(".code-copy-button");
      if (await button.evaluate((element) => getComputedStyle(element).opacity) !== "1") {
        throw new Error(`${route.path}: copy control must remain visible without hover`);
      }
      const started = Date.now();
      await button.click();
      await page.waitForFunction(
        (blockIndex) => document.querySelectorAll(".code-copy-button")[blockIndex]?.getAttribute("data-copied") === "true",
        index,
      );
      if (Date.now() - started > 500) throw new Error(`${route.path}: copy feedback took longer than 500 ms`);
      if (await button.locator('[role="status"]').textContent() !== "Copied!") {
        throw new Error(`${route.path}: copied state must be announced to assistive technology`);
      }
      const copied = await page.evaluate(() => navigator.clipboard.readText());
      if (copied !== examples[index].code) {
        throw new Error(`${route.path}: copied code does not match the visible example at index ${index}`);
      }
    }

    console.log(`${route.path}: ${examples.length} functional code examples verified`);
  }
  await context.close();

  const touchContext = await browser.newContext({
    hasTouch: true,
    isMobile: true,
    viewport: { width: 390, height: 844 },
  });
  const touchPage = await touchContext.newPage();
  await touchPage.goto(`${origin}/icons/`, { waitUntil: "networkidle" });
  const touchOpacity = await touchPage.locator(".code-copy-button").first().evaluate(
    (element) => getComputedStyle(element).opacity,
  );
  if (touchOpacity !== "1") {
    throw new Error(`touch: copy controls must remain visible, received opacity ${touchOpacity}`);
  }
  await touchContext.close();
} finally {
  await browser.close();
}
