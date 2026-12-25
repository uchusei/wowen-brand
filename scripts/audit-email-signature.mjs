import { access } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { siteUrl } from "../lib/site.ts";

const baseUrl = process.argv[2] ?? "http://127.0.0.1:3100/email-signature/";
const executablePath = process.env.WOWEN_CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

await access(executablePath);
const browser = await chromium.launch({ executablePath, headless: true });

try {
  for (const viewport of [
    { name: "desktop", width: 1280, height: 800 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({
      viewport,
      permissions: ["clipboard-read", "clipboard-write"],
    });
    const page = await context.newPage();
    // The public logo is checked after a copy. The audit must not depend on what is deployed.
    await page.route(`${siteUrl}/**`, (route) => route.fulfill({ path: "public/downloads/wowen-email-signature.png" }));
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });
    await page.goto(baseUrl, { waitUntil: "networkidle" });

    const result = await page.evaluate(() => {
      const rect = (selector) => {
        const bounds = document.querySelector(selector)?.getBoundingClientRect();
        return bounds ? { x: Math.round(bounds.x), width: Math.round(bounds.width) } : null;
      };
      const textStyle = (selector) => {
        const element = document.querySelector(selector);
        if (!element) return null;
        const style = getComputedStyle(element);
        return {
          color: style.color,
          fontSize: style.fontSize,
          fontWeight: style.fontWeight,
          lineHeight: style.lineHeight,
        };
      };
      const image = document.querySelector(".signature-preview img");
      return {
        title: document.querySelector("h1")?.textContent?.trim() ?? null,
        activeNavigation: document.querySelector(".sidebar-link-active")?.textContent?.trim() ?? null,
        canonical: document.head.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? null,
        sectionIds: [...document.querySelectorAll(".heading-link")].map((element) => element.id),
        builder: rect(".email-signature-builder"),
        inputCount: document.querySelectorAll(".signature-fields .form-field input.form-control").length,
        interfaceFonts: {
          fieldLabel: getComputedStyle(document.querySelector(".signature-fields .form-field > span")).fontFamily,
        },
        image: image instanceof HTMLImageElement ? {
          source: image.getAttribute("src"),
          complete: image.complete,
          width: image.naturalWidth,
          shownWidth: image.width,
          alt: image.alt,
        } : null,
        previewText: document.querySelector(".signature-preview")?.textContent?.replace(/\s+/g, " ").trim() ?? null,
        previewTypography: {
          name: textStyle('[data-signature-field="name"]'),
          role: textStyle('[data-signature-field="role"]'),
          email: textStyle('[data-signature-field="email"] a'),
          website: textStyle('[data-signature-field="website"] a'),
        },
        signatureBorders: [...document.querySelectorAll(".signature-preview td")].map((cell) => getComputedStyle(cell).borderTopWidth),
        contactRows: document.querySelectorAll('.signature-preview a[href^="mailto:"], .signature-preview a[href^="tel:"], .signature-preview a[href^="https:"]').length,
        previousHref: document.querySelector(".pagination-previous")?.getAttribute("href") ?? null,
        nextHref: document.querySelector(".pagination-next")?.getAttribute("href") ?? null,
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });

    if (result.title !== "Email signature" || result.activeNavigation !== "Email signature") {
      throw new Error(`${viewport.name}: Email signature page or active navigation is missing`);
    }
    if (Object.values(result.interfaceFonts).some((font) => !font.startsWith("Geist,"))) {
      throw new Error(`${viewport.name}: interface and descriptive labels must use Geist Sans: ${JSON.stringify(result.interfaceFonts)}`);
    }
    if (result.canonical !== `${siteUrl}/email-signature/`) {
      throw new Error(`${viewport.name}: canonical is incorrect: ${result.canonical}`);
    }
    if (JSON.stringify(result.sectionIds) !== JSON.stringify(["signature-builder"])) {
      throw new Error(`${viewport.name}: page sections are incomplete: ${JSON.stringify(result.sectionIds)}`);
    }
    if (
      result.inputCount !== 5 ||
      result.image?.source !== "/downloads/wowen-email-signature.png" ||
      !result.image.complete ||
      result.image.width !== 696 ||
      result.image.shownWidth !== 144 ||
      result.image.alt !== "WOWEN" ||
      !result.previewText?.includes("Emma Hager") ||
      !result.previewText.includes("WOWEN") ||
      !result.previewText.includes("emma@wowen.se") ||
      result.signatureBorders.some((width) => width !== "0px") ||
      result.contactRows !== 2
    ) {
      throw new Error(`${viewport.name}: signature builder or PNG preview is incomplete: ${JSON.stringify(result)}`);
    }
    const expectedTypography = {
      name: { color: "rgb(23, 23, 23)", fontSize: "12px", fontWeight: "600", lineHeight: "18px" },
      role: { color: "rgb(23, 23, 23)", fontSize: "12px", fontWeight: "500", lineHeight: "18px" },
      email: { color: "rgb(23, 23, 23)", fontSize: "12px", fontWeight: "400", lineHeight: "18px" },
      website: { color: "rgb(23, 23, 23)", fontSize: "12px", fontWeight: "400", lineHeight: "18px" },
    };
    if (JSON.stringify(result.previewTypography) !== JSON.stringify(expectedTypography)) {
      throw new Error(`${viewport.name}: signature typography is not readable WOWEN Black: ${JSON.stringify(result.previewTypography)}`);
    }
    if (result.clientWidth !== result.scrollWidth) {
      throw new Error(`${viewport.name}: horizontal overflow detected`);
    }
    if (result.previousHref !== "/imagery/" || result.nextHref !== "/avatar/") {
      throw new Error(`${viewport.name}: application pagination must run from Imagery to Avatar: ${JSON.stringify(result)}`);
    }
    if (viewport.name === "desktop") {
      for (const [label, measured] of Object.entries({ builder: result.builder })) {
        if (measured?.x !== 338 || measured?.width !== 864) {
          throw new Error(`desktop: ${label} must align to the content grid: ${JSON.stringify(measured)}`);
        }
      }

      const nameInput = page.locator('.signature-fields .form-field input').first();
      const roleInput = page.locator('.signature-fields .form-field input').nth(1);
      const phoneInput = page.locator('.signature-fields .form-field input').nth(3);
      await nameInput.fill("Alex Nordin");
      await roleInput.fill("WOWEN Labs");
      await phoneInput.fill("+46 70 123 45 67");
      const updatedPreview = await page.locator(".signature-preview").textContent();
      if (!updatedPreview?.includes("Alex Nordin") || !updatedPreview.includes("WOWEN Labs") || !updatedPreview.includes("+46 70 123 45 67")) {
        throw new Error(`desktop: live signature preview did not preserve entered capitalization: ${updatedPreview}`);
      }
      const phoneTypography = await page.locator('[data-signature-field="phone"] a').evaluate((element) => {
        const style = getComputedStyle(element);
        return { color: style.color, fontSize: style.fontSize, fontWeight: style.fontWeight, lineHeight: style.lineHeight };
      });
      if (JSON.stringify(phoneTypography) !== JSON.stringify(expectedTypography.email)) {
        throw new Error(`desktop: phone typography diverges from the contact style: ${JSON.stringify(phoneTypography)}`);
      }

      await page.getByRole("button", { name: "Copy email signature" }).click();
      await page.waitForFunction(() => document.querySelector(".signature-actions button")?.getAttribute("data-state") !== "idle");
      if (await page.locator(".signature-actions button").getAttribute("data-state") !== "copied") {
        throw new Error("desktop: rich signature copy failed");
      }
      const clipboard = await page.evaluate(async () => {
        const items = await navigator.clipboard.read();
        const item = items[0];
        const html = item.types.includes("text/html") ? await (await item.getType("text/html")).text() : "";
        const plain = item.types.includes("text/plain") ? await (await item.getType("text/plain")).text() : "";
        return { html, plain, types: item.types };
      });
      const colors = [...clipboard.html.matchAll(/#[0-9A-Fa-f]{6}/g)].map((match) => match[0].toUpperCase());
      const approvedColors = new Set(["#171717"]);
      if (
        !clipboard.types.includes("text/html") ||
        !clipboard.types.includes("text/plain") ||
        !clipboard.html.includes(`${siteUrl}/downloads/wowen-email-signature.png`) ||
        clipboard.html.includes("data:image/") ||
        clipboard.html.includes("border-top") ||
        clipboard.html.includes("&nbsp;&nbsp;·&nbsp;&nbsp;") ||
        !clipboard.html.includes("Alex Nordin") ||
        !clipboard.html.includes("WOWEN Labs") ||
        !clipboard.html.includes("+46 70 123 45 67") ||
        !clipboard.plain.includes("Alex Nordin") ||
        !clipboard.plain.includes("WOWEN Labs") ||
        !clipboard.plain.includes("+46 70 123 45 67") ||
        colors.some((color) => !approvedColors.has(color))
      ) {
        throw new Error(`desktop: clipboard package is incomplete or contains non-WOWEN colors: ${JSON.stringify({ ...clipboard, html: clipboard.html.slice(0, 240), colors })}`);
      }
    }
    if (viewport.name === "mobile") {
    }
    await context.close();
    console.log(`${viewport.name}: email signature verified`);
  }
} finally {
  await browser.close();
}
