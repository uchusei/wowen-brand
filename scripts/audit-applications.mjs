import { access, readFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import { siteUrl } from "../lib/site.ts";

const origin = process.argv[2] ?? "http://127.0.0.1:3100";
const portraitPaths = process.argv.slice(3);
const executablePath = process.env.WOWEN_CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";

await access(executablePath);
const browser = await chromium.launch({ executablePath, headless: true });

try {
  for (const viewport of [
    { name: "desktop", width: 1280, height: 800 },
    { name: "mobile", width: 390, height: 844 },
  ]) {
    const context = await browser.newContext({ viewport, acceptDownloads: true });
    const page = await context.newPage();
    await page.emulateMedia({ colorScheme: "light", reducedMotion: "reduce" });

    await page.goto(`${origin}/avatar/`, { waitUntil: "networkidle" });
    const avatar = await page.evaluate(() => {
      const image = document.querySelector(".avatar-preview img");
      const checked = document.querySelector('[data-avatar-color]:checked');
      const heading = document.querySelector(".heading-link h2");
      const icon = document.querySelector(".heading-link-icon");
      const headingRect = heading?.getBoundingClientRect();
      const iconRect = icon?.getBoundingClientRect();
      return {
        title: document.querySelector("h1")?.textContent?.trim(),
        active: document.querySelector(".sidebar-link-active")?.textContent?.trim(),
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
        backgrounds: [...document.querySelectorAll('[data-avatar-color]')].map((button) => button.getAttribute("aria-label")?.split(", ")[1]),
        backgroundTokens: [...document.querySelectorAll(".avatar-color-token")].map((token) => token.textContent?.trim()),
        checked: checked?.getAttribute("aria-label")?.split(", ")[1],
        customColors: document.querySelectorAll('input[type="color"]').length,
        objectFit: image ? getComputedStyle(image).objectFit : null,
        objectPosition: image ? getComputedStyle(image).objectPosition : null,
        centerDelta: headingRect && iconRect ? Math.abs((headingRect.top + headingRect.height / 2) - (iconRect.top + iconRect.height / 2)) : null,
        applications: [...document.querySelectorAll(".sidebar-group")].find((group) => group.querySelector(".sidebar-heading")?.textContent?.trim() === "Applications")?.textContent?.replace(/\s+/g, " ").trim(),
        components: [...document.querySelectorAll(".sidebar-group")].find((group) => group.querySelector(".sidebar-heading")?.textContent?.trim() === "Components")?.querySelectorAll("li").length,
        clientWidth: document.documentElement.clientWidth,
        scrollWidth: document.documentElement.scrollWidth,
      };
    });
    if (
      avatar.title !== "Avatar" || avatar.active !== "Avatar" || avatar.canonical !== `${siteUrl}/avatar/` ||
      avatar.backgrounds.length !== 19 || new Set(avatar.backgrounds).size !== 18 ||
      avatar.backgrounds.filter((color) => color === "#FAFAFA").length !== 2 ||
      !avatar.backgrounds.includes("#171717") || !avatar.backgroundTokens.includes("G050") || !avatar.backgroundTokens.includes("N050") ||
      avatar.checked !== "#91FF6A" || avatar.customColors !== 0 || avatar.objectFit !== "contain" || avatar.objectPosition !== "50% 100%" ||
      avatar.centerDelta === null || avatar.centerDelta > 0.5 || avatar.components !== 7 ||
      !avatar.applications?.includes("Avatar") || !avatar.applications.includes("Repository graphics")
    ) {
      throw new Error(`${viewport.name}: Avatar application is inconsistent: ${JSON.stringify(avatar)}`);
    }
    if (avatar.clientWidth !== avatar.scrollWidth) throw new Error(`${viewport.name}: Avatar page overflows horizontally`);

    const g600 = page.locator('[data-avatar-color="G600"]');
    await g600.scrollIntoViewIfNeeded();
    const beforeColorChange = await page.evaluate(() => {
      const preview = document.querySelector(".avatar-preview")?.getBoundingClientRect();
      const image = document.querySelector(".avatar-preview img")?.getBoundingClientRect();
      return {
        scrollY: window.scrollY,
        preview: preview ? { top: preview.top, left: preview.left, width: preview.width, height: preview.height } : null,
        image: image ? { top: image.top, left: image.left, width: image.width, height: image.height } : null,
      };
    });
    await g600.check({ force: true });
    await page.waitForTimeout(50);
    const colorChange = await page.evaluate(() => ({
      scrollY: window.scrollY,
      checked: document.querySelector('[data-avatar-color]:checked')?.getAttribute("aria-label")?.split(", ")[1],
      preview: (() => { const rect = document.querySelector(".avatar-preview")?.getBoundingClientRect(); return rect ? { top: rect.top, left: rect.left, width: rect.width, height: rect.height } : null; })(),
      image: (() => { const rect = document.querySelector(".avatar-preview img")?.getBoundingClientRect(); return rect ? { top: rect.top, left: rect.left, width: rect.width, height: rect.height } : null; })(),
    }));
    const geometryMoved = ["top", "left", "width", "height"].some((key) =>
      Math.abs((colorChange.preview?.[key] ?? 0) - (beforeColorChange.preview?.[key] ?? 0)) > 0.25 ||
      Math.abs((colorChange.image?.[key] ?? 0) - (beforeColorChange.image?.[key] ?? 0)) > 0.25,
    );
    if (Math.abs(colorChange.scrollY - beforeColorChange.scrollY) > 1 || geometryMoved || colorChange.checked !== "#A2FF84") {
      throw new Error(`${viewport.name}: Avatar background selection moved the viewport or preview: ${JSON.stringify({ beforeColorChange, colorChange, geometryMoved })}`);
    }

    if (viewport.name === "desktop") {
      for (const portraitPath of portraitPaths) {
        await page.locator('input[type="file"]').setInputFiles(portraitPath);
        await page.locator(".avatar-preview img").evaluate((image) => {
          if (!(image instanceof HTMLImageElement) || !image.complete || image.naturalWidth === 0 || image.naturalHeight === 0) {
            throw new Error("Uploaded portrait did not load");
          }
        });
      }
      const avatarSvgPromise = page.waitForEvent("download");
      await page.getByRole("button", { name: "Download SVG" }).click();
      const avatarSvg = await avatarSvgPromise;
      const avatarPngPromise = page.waitForEvent("download");
      await page.getByRole("button", { name: "Download PNG" }).click();
      const avatarPng = await avatarPngPromise;
      if (avatarSvg.suggestedFilename() !== "wowen-avatar.svg" || avatarPng.suggestedFilename() !== "wowen-avatar.png") {
        throw new Error(`Avatar exports use incorrect filenames: ${avatarSvg.suggestedFilename()}, ${avatarPng.suggestedFilename()}`);
      }
    }

    await page.goto(`${origin}/repository-graphics/`, { waitUntil: "networkidle" });
    const repository = await page.evaluate(() => ({
      title: document.querySelector("h1")?.textContent?.trim(),
      active: document.querySelector(".sidebar-link-active")?.textContent?.trim(),
      canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
      templates: document.querySelectorAll('input[name="repository-template"]').length,
      source: document.querySelector(".artwork-preview img")?.getAttribute("src"),
      complete: document.querySelector(".artwork-preview img")?.complete,
      width: document.querySelector(".artwork-preview img")?.naturalWidth,
      height: document.querySelector(".artwork-preview img")?.naturalHeight,
      original: document.querySelector(".artwork-downloads a[download]")?.getAttribute("href"),
      editorCount: document.querySelectorAll(".artwork-tool").length,
      fieldCount: document.querySelectorAll(".form-section").length,
      uploadCount: document.querySelectorAll(".artwork-uploads input[type=file]").length,
      dimensions: document.querySelector(".artwork-result .component-fieldset-header p")?.textContent?.trim(),
      clientWidth: document.documentElement.clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
    }));
    if (
      repository.title !== "Repository graphics" || repository.active !== "Repository graphics" ||
      repository.canonical !== `${siteUrl}/repository-graphics/` || repository.templates !== 3 || repository.editorCount !== 1 ||
      repository.fieldCount < 2 || repository.uploadCount !== 2 || !repository.complete || repository.width !== 1512 || repository.height !== 982 ||
      repository.source !== "/downloads/repo-images/repo-image-default.svg" ||
      repository.original !== "/downloads/repo-images/repo-image-default.svg" || repository.dimensions !== "1512 × 982"
    ) {
      throw new Error(`${viewport.name}: Repository graphics application is incomplete: ${JSON.stringify(repository)}`);
    }
    if (repository.clientWidth !== repository.scrollWidth) throw new Error(`${viewport.name}: Repository graphics page overflows horizontally`);

    if (viewport.name === "desktop") {
      await page.getByLabel("Project name").fill("Internal operations");
      await page.waitForFunction(() => document.querySelector(".artwork-preview img")?.getAttribute("src")?.startsWith("blob:"));
      const repositoryDownloadPromise = page.waitForEvent("download");
      await page.getByRole("button", { name: "Download SVG" }).click();
      const repositoryDownload = await repositoryDownloadPromise;
      const repositoryDownloadPath = await repositoryDownload.path();
      const repositorySvg = repositoryDownloadPath ? await readFile(repositoryDownloadPath, "utf8") : "";
      if (
        repositoryDownload.suggestedFilename() !== "wowen-repository-default.svg" ||
        !repositorySvg.includes('<rect width="1512" height="982"') ||
        !repositorySvg.includes('aria-label="Internal operations"') ||
        repositorySvg.includes("<text") ||
        repositorySvg.includes("data:image/svg+xml")
      ) {
        throw new Error(`desktop: Repository SVG export is not the edited source artwork: ${repositoryDownload.suggestedFilename()}`);
      }

      await page.getByRole("radio", { name: "Double" }).check({ force: true });
      await page.waitForFunction(() => {
        const image = document.querySelector(".artwork-preview img");
        return image?.getAttribute("src") === "/downloads/repo-images/repo-image-double.svg" && image.complete && image.naturalHeight === 1964;
      });
      const doubleTemplate = await page.evaluate(() => ({
        width: document.querySelector(".artwork-preview img")?.naturalWidth,
        height: document.querySelector(".artwork-preview img")?.naturalHeight,
        dimensions: document.querySelector(".artwork-result .component-fieldset-header p")?.textContent?.trim(),
        original: document.querySelector(".artwork-downloads a[download]")?.getAttribute("href"),
      }));
      if (
        doubleTemplate.width !== 1512 || doubleTemplate.height !== 1964 || doubleTemplate.dimensions !== "1512 × 1964" ||
        doubleTemplate.original !== "/downloads/repo-images/repo-image-double.svg"
      ) {
        throw new Error(`desktop: Double repository template lost its source dimensions: ${JSON.stringify(doubleTemplate)}`);
      }
      await page.goto(`${origin}/avatar/`, { waitUntil: "networkidle" });
    }

    await context.close();
    console.log(`${viewport.name}: Avatar and Repository graphics verified`);
  }
} finally {
  await browser.close();
}
