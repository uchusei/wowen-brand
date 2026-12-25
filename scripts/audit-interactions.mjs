/** Regression checks for behavior that only shows up when the site is used: menus, keyboard, theme, uploads, and dates. */
import assert from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import sharp from "sharp";
import { chromium } from "@playwright/test";
import { publishedPages } from "../lib/navigation.ts";
import { siteUrl } from "../lib/site.ts";

const origin = process.argv[2] ?? "http://127.0.0.1:3100";
const executablePath = process.env.WOWEN_CHROME_PATH ?? "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const redPixel = {
  name: "red.png",
  mimeType: "image/png",
  buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8DwHwAFBQIAX8jx0gAAAABJRU5ErkJggg==", "base64"),
};
const brokenImage = { name: "broken.png", mimeType: "image/png", buffer: Buffer.from("not an image") };

await access(executablePath);
const browser = await chromium.launch({ executablePath, headless: true });

async function withPage(options, check) {
  const { path, storageBlocked, now, ...contextOptions } = options;
  const context = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    reducedMotion: "reduce",
    ...contextOptions,
  });
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  if (now) await page.clock.setFixedTime(new Date(now));
  if (storageBlocked) {
    await page.addInitScript(() => {
      Object.defineProperty(window, "localStorage", { get() { throw new DOMException("Blocked", "SecurityError"); } });
    });
  }
  await page.goto(`${origin}${path}`, { waitUntil: "networkidle" });
  await check(page);
  assert.deepEqual(errors, [], "the page logged errors");
  await context.close();
}

/** How much greener than blue the greenest part of a picture is. Black is 0 and Signal Green 149. */
async function greenest(image) {
  const { data } = await sharp(image).flatten({ background: "#000000" }).raw().toBuffer({ resolveWithObject: true });
  let most = 0;
  for (let index = 0; index < data.length; index += 3) most = Math.max(most, data[index + 1] - data[index + 2]);
  return most;
}

/** A photo, and the same photo already cut to a circle, as an avatar that is downloaded and uploaded again. */
const blackPhotos = [
  { name: "photo.png", buffer: await sharp({ create: { width: 400, height: 400, channels: 3, background: "#000000" } }).png().toBuffer() },
  { name: "round.png", buffer: await sharp(Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1200"><circle cx="600" cy="600" r="600"/></svg>')).png().toBuffer() },
].map((photo) => ({ ...photo, mimeType: "image/png" }));

const activeText = (page) => page.evaluate(() => document.activeElement?.getAttribute("aria-label") ?? document.activeElement?.textContent?.trim());
const mobile = { width: 390, height: 844 };

const checks = {
  "mobile menu opens every page and the theme": () => withPage({ path: "/colors/", viewport: mobile }, async (page) => {
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    assert.equal(await menu.getByRole("link").count(), publishedPages.length);
    assert.equal(await menu.getByRole("link", { name: "Colors" }).getAttribute("aria-current"), "page");
    await menu.locator('label[for$="-dark"]').click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("dialog").count(), 0);
    assert.equal(await activeText(page), "Open menu", "focus returns to the menu button");
    await page.getByRole("button", { name: "Open menu" }).click();
    await menu.getByRole("link", { name: "Button" }).click();
    await page.waitForURL("**/button/");
    assert.equal(await page.locator("dialog").count(), 0, "the menu closes after navigation");
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark", "the theme survives navigation");
  }),

  "tablets get the menu too": () => withPage({ path: "/logotypes/", viewport: { width: 1200, height: 800 } }, async (page) => {
    assert.equal(await page.getByRole("button", { name: "Open menu" }).isVisible(), true);
  }),

  "the start page and the brand link show the Introduction": () => withPage({ path: "/colors/" }, async (page) => {
    await page.locator(".brand-link").click();
    await page.getByRole("heading", { level: 1, name: "Introduction" }).waitFor();
    assert.equal(new URL(page.url()).pathname, "/");
    assert.equal(await page.locator('.sidebar-link[aria-current="page"]').textContent(), "Introduction");
    await page.reload();
    assert.equal(await page.locator("h1").textContent(), "Introduction");
    assert.equal(await page.locator('link[rel="canonical"]').getAttribute("href"), `${siteUrl}/`);
    assert.equal(await page.title(), "WOWEN® – Brand Guidelines");
  }),

  "search works from the keyboard": () => withPage({ path: "/logotypes/" }, async (page) => {
    await page.getByRole("button", { name: "Search WOWEN" }).focus();
    await page.keyboard.press("ControlOrMeta+k");
    const dialog = page.getByRole("dialog", { name: "Search WOWEN Brand" });
    await dialog.waitFor();
    for (let step = 0; step < 30; step += 1) await page.keyboard.press("ArrowDown");
    const isActiveVisible = await page.evaluate(() => {
      const option = document.querySelector('[role="option"][aria-selected="true"]').getBoundingClientRect();
      const list = document.querySelector(".search-results").getBoundingClientRect();
      return option.top >= list.top && option.bottom <= list.bottom;
    });
    assert.equal(isActiveVisible, true, "the active result stays in view");
    for (let step = 0; step < 6; step += 1) {
      await page.keyboard.press("Tab");
      assert.equal(await page.evaluate(() => document.activeElement === document.body || Boolean(document.activeElement?.closest("dialog"))), true, "focus stays in the dialog");
    }
    await page.keyboard.press("ControlOrMeta+k");
    assert.equal(await page.locator("dialog").count(), 0, "the shortcut also closes");
    assert.equal(await activeText(page), "Search WOWEN", "focus returns to the search button");
    await page.keyboard.press("ControlOrMeta+k");
    await dialog.getByRole("combobox").fill("range date");
    await page.keyboard.press("Enter");
    await page.waitForURL("**/calendar/#range");
    await page.keyboard.press("ControlOrMeta+k");
    await dialog.getByRole("combobox").fill("zzzz");
    assert.equal(await dialog.getByRole("status").textContent(), "No results");
  }),

  "dialog shadows stay dark in dark mode": () => withPage({ path: "/colors/", colorScheme: "dark" }, async (page) => {
    await page.keyboard.press("ControlOrMeta+k");
    // The hairline borders end in "0px 1px". Every other layer is a soft shadow.
    const brightest = await page.locator(".search-dialog").evaluate((dialog) => {
      const layers = getComputedStyle(dialog).boxShadow.split(/,\s*(?=rgb)/).filter((layer) => !layer.endsWith(" 0px 1px"));
      return Math.max(...layers.map((layer) => Number(layer.match(/\d+/)[0])));
    });
    assert.ok(brightest < 60, `the shadow glows: ${brightest}`);
  }),

  "the sidebar keeps its place between pages": () => withPage({ path: "/inputs/", viewport: { width: 1440, height: 600 } }, async (page) => {
    const navigation = page.locator(".sidebar .sidebar-nav");
    assert.equal(await page.locator(".sidebar [aria-current]").evaluate((link) => {
      const box = link.getBoundingClientRect();
      return box.top > 0 && box.bottom <= innerHeight;
    }), true, "the current page is visible");
    await navigation.evaluate((element) => { element.scrollTop = 420; });
    const before = await navigation.evaluate((element) => element.scrollTop);
    await navigation.getByRole("link", { name: "Banner" }).click();
    await page.waitForURL("**/banner/");
    assert.equal(await navigation.evaluate((element) => element.scrollTop), before);
  }),

  "the theme works without storage": () => withPage({ path: "/colors/", colorScheme: "dark", storageBlocked: true }, async (page) => {
    assert.equal(await page.locator("html").getAttribute("data-theme"), "dark");
    await page.locator('.topbar label[for$="-light"]').click();
    assert.equal(await page.locator("html").getAttribute("data-theme"), "light");
  }),

  "every page has its own social metadata": async () => {
    for (const path of ["colors", "avatar", "calendar"]) {
      const html = await (await fetch(`${origin}/${path}/`)).text();
      const title = html.match(/<title>([^<]+)/)[1];
      assert.ok(html.includes(`<meta name="twitter:title" content="${title}"`), `${path} has its own title`);
      assert.ok(html.includes(`<meta property="og:url" content="${siteUrl}/${path}/"`), `${path} has its own address`);
      assert.ok(html.includes(`content="${siteUrl}/og-image.png"`), `${path} has a sharing image`);
    }
    assert.equal((await fetch(`${origin}/og-image.png`, { method: "HEAD" })).status, 200);
    const missing = await fetch(`${origin}/does-not-exist/`);
    assert.equal(missing.status, 404);
    assert.match(await missing.text(), /<title>Page not found/);
  },

  "selected controls are visible in dark mode": () => withPage({ path: "/inputs/", colorScheme: "dark" }, async (page) => {
    const colors = await page.evaluate(() => {
      const background = (selector) => getComputedStyle(document.querySelector(selector)).backgroundColor;
      return {
        card: background(".component-fieldset"),
        checkbox: background(".control-checkbox input:checked + .control-indicator"),
        switch: background(".control-switch input:checked + .switch-track"),
      };
    });
    assert.notEqual(colors.checkbox, colors.card);
    assert.notEqual(colors.switch, colors.card);
    await page.getByRole("switch").focus();
    await page.keyboard.press("Space");
    assert.equal(await page.getByRole("switch").isChecked(), false);
  }),

  "the signature is complete and warns about an offline logo": () => withPage({
    path: "/email-signature/",
    colorScheme: "dark",
    permissions: ["clipboard-read", "clipboard-write"],
  }, async (page) => {
    await page.route(`${siteUrl}/**`, (route) => route.fulfill({ status: 200, contentType: "text/html", body: "" }));
    await page.getByLabel("Phone – optional").fill("+46 (0)70 123 45 67");
    await page.getByLabel("Role or company").fill("");
    await page.getByRole("button", { name: "Copy email signature" }).click();
    const button = page.locator('.signature-actions button[data-state="copied"]');
    await button.waitFor();
    assert.equal(await button.evaluate((element) => getComputedStyle(element).color), "rgb(23, 23, 23)", "dark text on the light confirmation");
    const html = await page.evaluate(async () => {
      const [item] = await navigator.clipboard.read();
      return (await item.getType("text/html")).text();
    });
    assert.ok(html.includes('href="tel:+46701234567"'));
    assert.ok(html.includes(`${siteUrl}/downloads/wowen-email-signature.png`));
    assert.ok(!html.includes('data-signature-field="role"'), "an empty role leaves no row");
    await page.locator(".signature-notice").waitFor();
    await page.getByLabel("Name", { exact: true }).fill(" ");
    assert.equal(await page.getByRole("button", { name: /signature|copied/i }).first().isDisabled(), true);
  }),

  "avatar colors, uploads, and exports": () => withPage({ path: "/avatar/", acceptDownloads: true }, async (page) => {
    await page.locator('label:has([data-avatar-color="G050"])').click();
    assert.equal(await page.locator("[data-avatar-color]:checked").count(), 1, "two tokens can share a value without both being selected");
    await page.locator('[data-avatar-color="G050"]').press("ArrowRight");
    assert.equal(await page.locator("[data-avatar-color]:checked").getAttribute("data-avatar-color"), "N000");
    const input = page.locator('input[type="file"]');
    await input.setInputFiles(brokenImage);
    await page.getByText("That image could not be read").waitFor();
    await input.setInputFiles(redPixel);
    await page.locator('.avatar-preview img[src^="data:image/png"]').waitFor();
    assert.equal(await input.evaluate((element) => element.value), "", "the same file can be chosen again");
    for (const format of ["SVG", "PNG"]) {
      const download = page.waitForEvent("download");
      await page.getByRole("button", { name: `Download ${format}` }).click();
      const file = await readFile(await (await download).path());
      assert.ok(format === "PNG" ? file.readUInt32BE(16) === 1200 : file.includes("data:image/png;base64"));
    }
  }),

  "changing the theme never scrolls the page": async () => {
    for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
      for (const path of ["/colors/", "/avatar/", "/calendar/"]) {
        await withPage({ path, viewport }, async (page) => {
          await page.evaluate(() => window.scrollTo({ top: 600, behavior: "instant" }));
          const before = await page.evaluate(() => window.scrollY);
          assert.ok(before > 300, `${path} is long enough to scroll`);
          if (viewport.width < 1000) await page.getByRole("button", { name: "Open menu" }).click();
          const switcher = page.locator(viewport.width < 1000 ? ".mobile-menu .theme-switcher" : ".topbar .theme-switcher");
          for (const theme of ["Dark", "Light", "System"]) {
            await switcher.locator(`label[title="${theme} theme"]`).click();
            // The browser scrolls smoothly, so a jump takes a moment to show.
            await page.waitForTimeout(400);
            assert.equal(await page.evaluate(() => window.scrollY), before, `${path} at ${viewport.width} px, ${theme}`);
          }
        });
      }
    }
  },

  "links to a section land below the header": async () => {
    for (const path of ["/calendar/#presets", "/spacing-and-grid/#columns", "/radius-and-materials/#surfaces", "/slogans/#stitch-and-bitch", "/logotypes/#favicons"]) {
      await withPage({ path }, async (page) => {
        // Smooth scrolling is done when the position is the same twice in a row.
        for (let previous = -1, current = 0; previous !== current;) {
          previous = current;
          await page.waitForTimeout(250);
          current = await page.evaluate(() => window.scrollY);
        }
        const gap = await page.evaluate(() => (
          document.getElementById(location.hash.slice(1)).getBoundingClientRect().top - document.querySelector(".topbar").getBoundingClientRect().bottom
        ));
        assert.ok(gap >= 0 && gap < 120, `${path} stops ${gap} px below the header`);
      });
    }
  },

  "a cut-off portrait fills the avatar and a complete one keeps its headroom": () => withPage({ path: "/avatar/", acceptDownloads: true }, async (page) => {
    const image = page.locator(".avatar-preview img");
    assert.equal(await image.getAttribute("data-fit"), "contain", "the approved portrait is shown whole");
    const figure = (left, top, width, height) => sharp({ create: { width: 640, height: 420, channels: 4, background: "#00000000" } })
      .composite([{ input: { create: { width, height, channels: 4, background: "#ff0000" } }, left, top }]);
    const upload = async (name, mimeType, buffer) => {
      const previous = await image.getAttribute("src");
      await page.locator('input[type="file"]').setInputFiles({ name, mimeType, buffer });
      await page.waitForFunction((source) => document.querySelector(".avatar-preview img").getAttribute("src") !== source, previous);
    };
    const topCenter = async () => {
      const event = page.waitForEvent("download");
      await page.getByRole("button", { name: "Download PNG" }).click();
      const { data } = await sharp(await (await event).path()).extract({ left: 600, top: 4, width: 1, height: 1 }).raw().toBuffer({ resolveWithObject: true });
      return [...data.subarray(0, 3)];
    };
    for (const format of ["png", "avif", "webp"]) {
      await upload(`cut.${format}`, `image/${format}`, await figure(200, 0, 240, 420).toFormat(format).toBuffer());
      assert.equal(await image.getAttribute("data-fit"), "cover", `${format}: a flat top edge is outside the circle`);
      assert.match(await image.getAttribute("src"), /^data:image\/png/, `${format}: exports use a format every program opens`);
      const [red, green] = await topCenter();
      assert.ok(red > 240 && green < 20, `${format}: no background shows above the cut in the exported file`);
    }
    await upload("whole.png", "image/png", await figure(200, 60, 240, 300).png().toBuffer());
    assert.equal(await image.getAttribute("data-fit"), "contain", "a figure with space around it is shown whole");
  }),

  "images can be dropped on the tools": async () => {
    const drop = (page, selector) => page.evaluate(async ([target, url]) => {
      const file = new File([await (await fetch(url)).blob()], "drop.png", { type: "image/png" });
      const dataTransfer = new DataTransfer();
      dataTransfer.items.add(file);
      const element = document.querySelector(target);
      element.dispatchEvent(new DragEvent("dragover", { bubbles: true, cancelable: true, dataTransfer }));
      return element.dispatchEvent(new DragEvent("drop", { bubbles: true, cancelable: true, dataTransfer }));
    }, [selector, "/favicon-32x32.png"]);
    await withPage({ path: "/avatar/" }, async (page) => {
      for (const target of [".avatar-preview", ".avatar-controls .pill"]) {
        const previous = await page.locator(".avatar-preview img").getAttribute("src");
        assert.equal(await drop(page, target), false, "the browser does not open the file instead");
        await page.locator('.avatar-preview img[src^="data:image/png"]').waitFor();
        assert.equal(await page.locator(".avatar-builder").getAttribute("data-dragging"), "false", "the drop highlight ends");
        if (target === ".avatar-preview") assert.notEqual(await page.locator(".avatar-preview img").getAttribute("src"), previous);
      }
    });
    await withPage({ path: "/repository-graphics/" }, async (page) => {
      await page.waitForFunction(() => !document.querySelector(".artwork-downloads button").disabled);
      assert.equal(await drop(page, ".artwork-uploads label"), false);
      await page.locator('.artwork-preview img[src^="blob:"]').waitFor();
    });
  },

  "repository graphics keep everything that was not edited": () => withPage({ path: "/repository-graphics/", acceptDownloads: true }, async (page) => {
    const download = page.getByRole("button", { name: "Download SVG" });
    const save = async () => {
      const event = page.waitForEvent("download");
      await download.click();
      return readFile(await (await event).path(), "utf8");
    };
    for (const template of ["Default", "Two authors", "Double"]) {
      await page.getByRole("radio", { name: template }).check({ force: true });
      await page.waitForFunction(() => !document.querySelector(".artwork-downloads button").disabled);
      const source = await (await fetch(`${origin}${await page.locator(".artwork-downloads a").getAttribute("href")}`)).text();
      assert.equal(await save(), source, `${template}: without edits the file is the original`);
      await page.getByLabel("Name", { exact: true }).fill("Kim $& <Ek>");
      const edited = await save();
      assert.ok(edited.includes("Kim $&amp; &lt;Ek&gt;"), `${template}: special characters survive`);
      assert.ok(edited.includes('aria-label="Product Lead – Developer – UX Designer"'), `${template}: the role is unchanged`);
      assert.ok(!/<text|font-family/.test(edited), `${template}: text is outlined, so no program can replace the font`);
      assert.equal((edited.match(/<image /g) ?? []).length, (source.match(/<image /g) ?? []).length, `${template}: portraits are kept`);
      assert.equal(await page.evaluate((svg) => new DOMParser().parseFromString(svg, "image/svg+xml").querySelector("parsererror") === null, edited), true);
    }
    await page.getByRole("button", { name: "Reset" }).click();
    assert.equal(await page.getByLabel("Name", { exact: true }).inputValue(), "Emma Hager");
  }),

  "edited text looks like the original artwork": () => withPage({ path: "/repository-graphics/", acceptDownloads: true }, async (page) => {
    const render = (svg) => sharp(Buffer.from(svg), { unlimited: true }).extract({ left: 60, top: 390, width: 800, height: 240 }).flatten({ background: "#ffffff" }).greyscale().raw().toBuffer();
    const source = await (await fetch(`${origin}${await page.locator(".artwork-downloads a").getAttribute("href")}`)).text();
    await page.waitForFunction(() => !document.querySelector(".artwork-downloads button").disabled);
    // The same words again, so that every difference comes from how the tool draws them.
    await page.getByLabel("Category").fill("Prototype ");
    const event = page.waitForEvent("download");
    await page.getByRole("button", { name: "Download SVG" }).click();
    const [before, after] = await Promise.all([source, await readFile(await (await event).path(), "utf8")].map(render));
    const ink = (pixels) => pixels.reduce((sum, value) => sum + 255 - value, 0);
    const difference = before.reduce((sum, value, index) => sum + Math.abs(value - after[index]), 0);
    assert.ok(difference / ink(before) < 0.05, `${(100 * difference / ink(before)).toFixed(1)} % of the text differs`);
  }),

  "no color shows around an avatar photo": () => withPage({ path: "/avatar/", acceptDownloads: true, viewport: { width: 1280, height: 1000 } }, async (page) => {
    const image = page.locator(".avatar-preview img");
    for (const photo of blackPhotos) {
      const previous = await image.getAttribute("src");
      await page.locator('input[type="file"]').setInputFiles(photo);
      await page.waitForFunction((source) => document.querySelector(".avatar-preview img").getAttribute("src") !== source, previous);
      assert.ok(await greenest(await page.locator(".avatar-preview").screenshot()) < 3, `${photo.name}: preview`);
      for (const format of ["SVG", "PNG"]) {
        const event = page.waitForEvent("download");
        await page.getByRole("button", { name: `Download ${format}` }).click();
        const path = await (await event).path();
        const file = await sharp(path).resize(301).png().toBuffer();
        assert.ok(await greenest(file) < 3, `${photo.name}: ${format}`);
        if (format === "PNG") continue;
        // Figma and Illustrator soften every layer on its own, so there may only be one: a picture with the color in it.
        const svg = await readFile(path, "utf8");
        assert.equal(svg.match(/<(?:image|rect|path|circle)/g).join(), "<circle,<image", "one picture cut by one circle");
        const picture = await sharp(Buffer.from(svg.match(/href="data:image\/png;base64,([^"]+)"/)[1], "base64")).stats();
        assert.ok(picture.isOpaque, "the picture has no transparent parts");
      }
    }
  }),

  "no color shows around the author photos": () => withPage({ path: "/repository-graphics/", acceptDownloads: true }, async (page) => {
    const places = { Default: [[112, 830, 59]], "Two authors": [[105.875, 825.523, 45.099], [470.039, 825.523, 45.099]], Double: [[112, 830, 59]] };
    const scale = 8;
    for (const [template, portraits] of Object.entries(places)) {
      await page.getByRole("radio", { name: template }).check({ force: true });
      await page.waitForFunction(() => !document.querySelector(".artwork-downloads button").disabled);
      for (const photo of blackPhotos) {
        for (const index of portraits.keys()) await page.locator('input[type="file"]').nth(index).setInputFiles(photo);
        await page.waitForTimeout(400);
        const event = page.waitForEvent("download");
        await page.getByRole("button", { name: "Download SVG" }).click();
        const svg = await readFile(await (await event).path(), "utf8");
        const pictures = [...svg.matchAll(/photo"><clipPath[^>]*>.*?<\/clipPath><image href="data:image\/png;base64,([^"]+)"/g)];
        assert.equal(pictures.length, portraits.length, `${template}: every photo is in the file`);
        for (const [index, [x, y, size]] of portraits.entries()) {
          assert.ok(await greenest(Buffer.from(pictures[index][1], "base64")) < 3, `${template}, ${photo.name}: no color in the corners either`);
          const area = { left: Math.floor(x * scale) - 8, top: Math.floor(y * scale) - 8, width: Math.ceil(size * scale) + 16, height: Math.ceil(size * scale) + 16 };
          const cut = await sharp(Buffer.from(svg), { density: 72 * scale, limitInputPixels: false }).extract(area).png().toBuffer();
          assert.ok(await greenest(cut) < 3, `${template}, ${photo.name}: a border shows around photo ${index + 1}`);
        }
      }
    }
  }),

  "the previous and next page never touch on a narrow phone": () => withPage({ path: "/introduction/", viewport: { width: 320, height: 700 } }, async (page) => {
    const paths = await page.locator(".sidebar-link").evaluateAll((links) => links.map((link) => link.getAttribute("href")));
    assert.ok(paths.length > 10);
    for (const path of paths) {
      await page.goto(new URL(path, page.url()).href);
      const { distance, overflow } = await page.evaluate(() => {
        const box = (direction) => document.querySelector(`.pagination-${direction} .pagination-title`)?.getBoundingClientRect();
        const [previous, next] = [box("previous"), box("next")];
        const isBeside = previous && next && next.top < previous.bottom && previous.top < next.bottom;
        return { distance: isBeside ? next.left - previous.right : null, overflow: document.documentElement.scrollWidth - innerWidth };
      });
      assert.ok(distance === null || distance >= 8, `${path}: ${distance} pixels apart`);
      assert.equal(overflow, 0, path);
    }
  }),

  "the spacing examples keep the distances the page describes, at every width": async () => {
    for (const width of [390, 800, 1300]) {
      await withPage({ path: "/spacing-and-grid/", viewport: { width, height: 900 } }, async (page) => {
        const result = await page.evaluate(() => {
          const rect = (element) => element.getBoundingClientRect();
          const card = document.querySelector(".proximity-example");
          const [name, role] = card.querySelectorAll("label");
          const frames = document.querySelectorAll(".page-layout-example, .column-example");
          return {
            distances: [
              rect(name.lastElementChild).top - rect(name.firstElementChild).bottom,
              rect(role).top - rect(name).bottom,
              rect(name).left - rect(card).left - card.clientLeft,
            ],
            outside: [...frames].flatMap((frame) => [...frame.querySelectorAll("*")]
              .filter((child) => rect(child).right > rect(frame).right + 1 || child.scrollWidth > child.clientWidth + 1)
              .map((child) => child.textContent)),
          };
        });
        assert.deepEqual(result.outside, [], `${width}: examples stay inside their frame`);
        assert.deepEqual(result.distances, [8, 16, 24], `${width}: label, fields, and card`);
      });
    }
  },

  "an open list works with mouse and keyboard, and touch keeps the system picker": async () => {
    await withPage({ path: "/inputs/", viewport: { width: 1280, height: 900 } }, async (page) => {
      const field = page.getByRole("combobox", { name: "Role" });
      const list = page.getByRole("listbox", { name: "Role" });
      const value = () => field.inputValue();
      const active = () => list.locator('[data-active="true"]').innerText();
      await field.click();
      assert.deepEqual(await list.getByRole("option").allInnerTexts(), ["Design", "Engineering", "Operations"]);
      assert.equal(await list.getByRole("option", { selected: true }).innerText(), "Design");
      await list.getByRole("option", { name: "Operations" }).click();
      assert.equal(await value(), "operations");
      assert.equal(await list.count(), 0);
      assert.equal(await field.evaluate((element) => element === document.activeElement), true, "focus returns to the field");
      await page.keyboard.press("Space");
      await page.keyboard.press("Home");
      assert.equal(await active(), "Design");
      await page.keyboard.press("e");
      assert.equal(await active(), "Engineering");
      await page.keyboard.press("Escape");
      assert.equal(await value(), "operations", "Escape changes nothing");
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("ArrowUp");
      await page.keyboard.press("Enter");
      assert.equal(await value(), "engineering");
      await field.click();
      await field.click();
      assert.equal(await list.count(), 0, "a second click closes the list");
      await field.click();
      await page.getByRole("heading", { name: "Text fields" }).click();
      assert.equal(await list.count(), 0, "a click beside the list closes it");
      await field.focus();
      await page.keyboard.press("ArrowDown");
      await page.keyboard.press("Tab");
      assert.equal(await list.count(), 0);
      assert.equal(await page.getByLabel("Website").evaluate((element) => element === document.activeElement), true, "Tab goes on to the next field");
    });
    await withPage({ path: "/inputs/", viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true }, async (page) => {
      await page.getByLabel("Role").tap();
      assert.equal(await page.getByRole("listbox").count(), 0);
    });
    await withPage({ path: "/social-media/", viewport: { width: 1280, height: 420 } }, async (page) => {
      await page.getByLabel("Format", { exact: true }).click();
      const box = await page.getByRole("listbox").boundingBox();
      assert.ok(box.y >= 0 && box.y + box.height <= 420, `the list stays inside a low window: ${JSON.stringify(box)}`);
    });
  },

  "social posts have the right size and keep all text inside": () => withPage({ path: "/social-media/", acceptDownloads: true }, async (page) => {
    await page.locator(".artwork-preview img").waitFor();
    const save = async (type) => {
      const event = page.waitForEvent("download");
      await page.getByRole("button", { name: `Download ${type}` }).click();
      return readFile(await (await event).path());
    };
    const sizes = {
      square: [1080, 1080], portrait: [1080, 1350], vertical: [1080, 1920], landscape: [1200, 627],
      widescreen: [1920, 1080], "profile-cover": [1584, 396], "page-cover": [1128, 191],
    };
    for (const template of ["Text", "Poster"]) {
      await page.getByRole("radio", { name: template }).check({ force: true });
      await page.getByRole("textbox", { name: "Headline", exact: true }).fill("Räksmörgåsar och jättelångasammansattaord i en väldigt lång rubrik ".repeat(3));
      if (template === "Text") await page.getByRole("textbox", { name: "Detail", exact: true }).fill("En mening som är alldeles för lång för en bild. ".repeat(5));
      for (const [format, [width, height]] of Object.entries(sizes)) {
        await page.getByLabel("Format", { exact: true }).selectOption(format);
        const { data, info } = await sharp(await save("PNG")).removeAlpha().raw().toBuffer({ resolveWithObject: true });
        assert.deepEqual([info.width, info.height], [width, height], format);
        let [left, right, top, bottom] = [width, 0, height, 0];
        for (let index = 0; index < data.length; index += 3) {
          if (data[index + 1] < 80) continue;
          const pixel = index / 3;
          left = Math.min(left, pixel % width);
          right = Math.max(right, pixel % width);
          top = Math.min(top, Math.floor(pixel / width));
          bottom = Math.max(bottom, Math.floor(pixel / width));
        }
        const isCover = format.endsWith("cover");
        const edge = isCover ? 20 : 50;
        const inset = format === "vertical" ? 240 : edge;
        assert.ok(
          left >= (isCover ? width * 0.33 : edge) && right <= width - edge && top >= inset && bottom <= height - inset,
          `${template} ${format}: content reaches ${left}, ${top}, ${right}, ${bottom}`,
        );
      }
    }
    await page.getByRole("radio", { name: "Text" }).check({ force: true });
    await page.getByLabel("Format", { exact: true }).selectOption("square");
    await page.getByRole("textbox", { name: "Headline", exact: true }).fill("Hej 🎉 <Kim> & co");
    await page.getByText("Geist cannot draw 🎉").waitFor();
    const svg = (await save("SVG")).toString();
    assert.ok(svg.includes("&lt;Kim&gt; &amp; co"));
    assert.equal(await page.evaluate((text) => new DOMParser().parseFromString(text, "image/svg+xml").querySelector("parsererror") === null, svg), true);
    await page.getByRole("radio", { name: "Photo" }).check({ force: true });
    await page.getByRole("radio", { name: "Split" }).check({ force: true });
    await page.locator('input[type="file"]').setInputFiles(redPixel);
    await page.waitForFunction(() => !document.querySelector(".artwork-preview .loading-dots"));
    const pixel = async () => [...await sharp(await save("PNG")).extract({ left: 600, top: 20, width: 1, height: 1 }).removeAlpha().raw().toBuffer()];
    const [gray, ...others] = await pixel();
    assert.ok(others.every((value) => Math.abs(value - gray) < 4), "photos are black and white from the start");
    await page.getByLabel("Black and white").uncheck({ force: true });
    const [red, green] = await pixel();
    assert.ok(red > 200 && green < 60, "and can keep their color");
    await page.getByRole("radio", { name: "Slogan" }).check({ force: true });
    await page.getByRole("combobox", { name: "Slogan" }).selectOption("stitch-together");
    assert.ok((await save("SVG")).toString().includes("At WOWEN, we stitch together."));
    await page.getByRole("button", { name: "Reset" }).click();
    assert.equal(await page.getByRole("textbox", { name: "Label", exact: true }).inputValue(), "WOWEN");
  }),

  "posts can change typeface, capitals, and logotype": () => withPage({ path: "/social-media/", acceptDownloads: true }, async (page) => {
    const image = page.locator(".artwork-preview img");
    await image.waitFor();
    /** What the preview draws: every text and logotype with its place, size, and shape. */
    const drawing = () => page.evaluate(async () => {
      const source = await (await fetch(document.querySelector(".artwork-preview img").src)).text();
      const holder = document.createElement("div");
      holder.innerHTML = source;
      document.body.append(holder);
      const box = (element) => { const { height, width, x, y } = element.getBBox(); return { height, width, x, y }; };
      const texts = [...holder.querySelectorAll("path[aria-label]")].map((path) => ({ text: path.getAttribute("aria-label"), shape: path.getAttribute("d"), ...box(path) }));
      const mark = holder.querySelector("g[transform]").getBoundingClientRect();
      const logotype = { bottom: mark.bottom - holder.querySelector("svg").getBoundingClientRect().top, ratio: mark.width / mark.height };
      holder.remove();
      return { texts, logotype };
    });
    const change = async (action) => {
      const previous = await image.getAttribute("src");
      await action();
      await page.waitForFunction((source) => (document.querySelector(".artwork-preview img")?.src ?? source) !== source, previous);
      return drawing();
    };
    const named = ({ texts }, text) => texts.find((item) => item.text === text);
    const first = await drawing();
    const [headline, label, detail] = ["Fully committed to hexing the patriarchy.", "WOWEN", "Part tech collective. Part coven."];
    assert.ok(named(first, headline).y - first.logotype.bottom > 90, "the headline keeps its distance to the logotype");
    // The same words in the weights that the Typography page sets: 600 for headings and 400 for labels.
    const widths = await page.evaluate(async ([title, small]) => {
      await Promise.all([document.fonts.load("600 100px Geist"), document.fonts.load("400 100px Geist")]);
      const context = document.createElement("canvas").getContext("2d");
      const width = (weight, text) => { context.font = `${weight} 100px Geist`; return context.measureText(text).width; };
      return { headline: width(600, title), label: width(400, small) };
    }, ["Fully committed", label]);
    const posted = await change(() => page.getByRole("textbox", { name: "Headline", exact: true }).fill("Fully committed"));
    assert.ok(Math.abs(named(posted, "Fully committed").width / (widths.headline * 1.12) - 1) < 0.03, "headlines are semibold");
    assert.ok(Math.abs(named(posted, label).width / (widths.label * 0.28) - 1) < 0.04, "labels are regular");
    await change(() => page.getByRole("textbox", { name: "Headline", exact: true }).fill(headline));

    const sans = await change(() => page.getByLabel("Detail typeface").selectOption("geist"));
    assert.notEqual(named(sans, detail).shape, named(first, detail).shape);
    assert.equal(named(sans, label).shape, named(first, label).shape, "the label is in Geist whatever the detail uses");
    const mono = await change(() => page.getByLabel("Headline typeface").selectOption("geist-mono"));
    assert.notEqual(named(mono, headline).shape, named(first, headline).shape);
    const capitals = await change(() => page.getByLabel("Headline in capitals").check({ force: true }));
    assert.notEqual(named(capitals, headline).shape, named(mono, headline).shape);
    const written = await change(() => page.getByLabel("Label and detail in capitals").uncheck({ force: true }));
    assert.notEqual(named(written, detail).shape, named(capitals, detail).shape);
    assert.equal(named(written, label).shape, named(first, label).shape, "text that is written in capitals stays that way");

    const ratios = [];
    for (const id of ["primary", "wordmark-and-icon", "icon", "w-icon"]) {
      ratios.push(Math.round((await change(() => page.getByLabel("Logotype").selectOption(id))).logotype.ratio * 10));
    }
    assert.equal(new Set(ratios).size, 4, `four logotypes: ${ratios}`);

    await change(() => page.getByRole("radio", { name: "Poster" }).check({ force: true }));
    assert.equal(await page.getByRole("textbox", { name: "Label", exact: true }).count() + await page.getByRole("textbox", { name: "Detail", exact: true }).count(), 0);
    for (const words of [12, 40, 120, 300]) {
      const { texts } = await change(() => page.getByRole("textbox", { name: "Headline", exact: true }).fill("weaving the web ".repeat(words / 3)));
      assert.equal(texts.length, 1);
      const { height, width, x, y } = texts[0];
      assert.ok(x >= 60 && y >= 200 && x + width <= 1020 && y + height <= 975, `${words} words stay inside: ${[x, y, width, height]}`);
      assert.equal(texts[0].text.split(" ").length, Math.floor(words / 3) * 3, "no word is left out");
    }
  }),

  "photos and posts get grain and contrast only where they are chosen": async () => {
    const read = async (file, area) => {
      // Statistics are always for the whole file, so the area has to be a file of its own.
      const { channels } = await sharp(await sharp(file).removeAlpha().extract(area).png().toBuffer()).stats();
      return { deviation: Math.max(...channels.map(({ stdev }) => stdev)), mean: channels.reduce((sum, { mean }) => sum + mean, 0) / channels.length };
    };
    const saver = (page) => async (name) => {
      const event = page.waitForEvent("download");
      await page.getByRole("button", { name }).click();
      const download = await event;
      return { file: await readFile(await download.path()), name: download.suggestedFilename() };
    };
    await withPage({ path: "/imagery/", acceptDownloads: true }, async (page) => {
      const save = saver(page);
      const set = (label, isOn) => page.getByLabel(label, { exact: true }).setChecked(isOn, { force: true });
      const space = { left: 10, top: 10, width: 80, height: 80 };
      const styled = await save("Download photo");
      assert.equal(styled.name, "wowen-photo-1280x1280.jpg");
      const grainy = await read(styled.file, space);
      assert.ok(grainy.deviation > 12 && grainy.mean > 38 && grainy.mean < 55, `grain on a soft black: ${JSON.stringify(grainy)}`);
      await set("Grain", false);
      const contrast = await read((await save("Download photo")).file, space);
      assert.ok(contrast.deviation < 3 && Math.abs(contrast.mean - 30) < 3, `a soft black: ${JSON.stringify(contrast)}`);
      await set("Contrast", false);
      assert.ok((await read((await save("Download photo")).file, space)).mean < 12, "the photo as it was");

      await page.getByRole("radio", { name: "1920 × 1080" }).check({ force: true });
      const wide = await save("Download photo");
      assert.equal(wide.name, "wowen-photo-1920x1080.jpg");
      const { height, width } = await sharp(wide.file).metadata();
      assert.deepEqual([width, height], [1920, 1080]);
      await page.getByRole("radio", { name: "1280 × 1280" }).check({ force: true });

      await set("Grain", true);
      await page.getByRole("button", { name: "Download photo" }).and(page.locator(":enabled")).waitFor();
      const preview = await page.locator(".artwork-preview img").getAttribute("src");
      const cutOut = await sharp({ create: { width: 200, height: 200, channels: 4, background: "#00000000" } })
        .composite([{ input: { create: { width: 100, height: 100, channels: 4, background: "#808080" } }, left: 50, top: 50 }]).png().toBuffer();
      await page.locator('input[type="file"]').setInputFiles({ name: "cut-out.png", mimeType: "image/png", buffer: cutOut });
      await page.waitForFunction((before) => document.querySelector(".artwork-preview img").src !== before, preview);
      const png = await save("Download photo");
      assert.equal(png.name, "wowen-photo-1280x1280.png");
      assert.equal((await sharp(png.file).ensureAlpha().raw().toBuffer())[3], 0, "a cut-out stays see-through");
      await page.locator('input[type="file"]').setInputFiles(brokenImage);
      await page.getByText("That image could not be read").waitFor();
    });
    await withPage({ path: "/social-media/", acceptDownloads: true }, async (page) => {
      await page.locator(".artwork-preview img").waitFor();
      const save = saver(page);
      const corner = { left: 900, top: 20, width: 80, height: 80 };
      assert.equal((await read((await save("Download PNG")).file, corner)).deviation, 0, "posts have no grain from the start");
      assert.equal(await page.getByLabel("Contrast", { exact: true }).count(), 0, "contrast is for photos");
      assert.equal(await page.getByRole("group", { name: "Effects" }).count(), 1);
      await page.getByLabel("Grain", { exact: true }).check({ force: true });
      const { file } = await save("Download PNG");
      assert.ok((await read(file, corner)).deviation > 12);
      const { data, info } = await sharp(file).removeAlpha().raw().toBuffer({ resolveWithObject: true });
      let whitePixels = 0;
      for (let index = 0; index < data.length; index += info.channels) if (data[index] === 255 && data[index + 1] === 255 && data[index + 2] === 255) whitePixels += 1;
      assert.ok(whitePixels > 20_000, `text stays clean on top of the grain: ${whitePixels}`);
      for (const template of ["Poster", "Photo", "Slogan"]) {
        await page.getByRole("radio", { name: template }).check({ force: true });
        assert.ok((await read((await save("Download PNG")).file, corner)).deviation > 12, `${template} has grain`);
      }
    });
    await withPage({ path: "/avatar/" }, async (page) => {
      assert.equal(await page.getByText(/grain/i).count(), 0, "avatars never have grain");
    });
  },

  "the calendar follows today's date and the keyboard": () => withPage({ path: "/calendar/", now: "2027-01-30T12:00:00" }, async (page) => {
    const calendar = page.locator("section:has(#default)");
    const focused = () => page.evaluate(() => document.activeElement?.getAttribute("data-date"));
    assert.equal(await calendar.locator('[aria-current="date"]').getAttribute("data-date"), "2027-01-30");
    assert.equal(await calendar.locator('.calendar-day[tabindex="0"]').count(), 1);
    await calendar.locator('.calendar-day[tabindex="0"]').focus();
    await page.locator('section:has(#default) [data-date="2027-01-30"]').click();
    const steps = [["ArrowRight", "2027-01-31"], ["PageDown", "2027-02-28"], ["ArrowDown", "2027-03-07"], ["Home", "2027-03-01"], ["End", "2027-03-07"], ["Shift+PageUp", "2026-03-07"]];
    for (const [key, date] of steps) {
      await page.keyboard.press(key);
      assert.equal(await focused(), date, key);
    }
    await page.keyboard.press("Enter");
    assert.equal(await calendar.locator(".calendar-day-selected").getAttribute("data-date"), "2026-03-07");

    const limits = page.locator("section:has(#limits)");
    assert.equal(await limits.getByRole("button", { name: "Previous month" }).isDisabled(), true);
    assert.equal(await limits.locator('[data-date="2027-01-22"]').isDisabled(), true);
    await limits.locator('[data-date="2027-01-23"]').focus();
    await page.keyboard.press("ArrowLeft");
    assert.equal(await focused(), "2027-01-23", "the keyboard stops at the limit");

    const presets = page.locator("section:has(#presets)");
    await presets.getByRole("button", { name: "Next week" }).click();
    assert.deepEqual(await presets.locator("[data-range-value]").allTextContents(), ["Feb 1, 2027", "Feb 7, 2027"]);
  }),

  "icon search understands spaces and empty results": () => withPage({ path: "/icons/" }, async (page) => {
    const search = page.getByRole("searchbox");
    await search.fill("arrow right");
    assert.ok(await page.locator('[data-icon-name="arrowright"]').isVisible());
    await search.fill("zzzz");
    await page.getByText("No icons match").waitFor();
    await page.getByRole("button", { name: "Clear search" }).click();
    assert.equal(await page.locator(".icon-card").count(), 48);
  }),

  "colors can be copied without the Clipboard API": () => withPage({ path: "/colors/" }, async (page) => {
    await page.evaluate(() => {
      Object.defineProperty(navigator, "clipboard", { value: undefined });
      document.addEventListener("copy", () => { window.copiedText = document.activeElement.value; });
    });
    const swatch = page.locator(".color-swatch").first();
    await swatch.click();
    await page.waitForFunction(() => window.copiedText);
    assert.equal(await page.evaluate(() => window.copiedText), "#171717");
    assert.equal(await swatch.evaluate((element) => element === document.activeElement), true, "focus stays on the swatch");
  }),

  "touch fields do not trigger iOS zoom": () => withPage({ path: "/inputs/", viewport: mobile, hasTouch: true, isMobile: true }, async (page) => {
    const sizes = await page.locator(".form-control").evaluateAll((fields) => fields.map((field) => parseFloat(getComputedStyle(field).fontSize)));
    assert.ok(sizes.every((size) => size >= 16), `field sizes: ${sizes}`);
  }),
};

const failures = [];
try {
  const queue = Object.entries(checks);
  await Promise.all(Array.from({ length: 4 }, async () => {
    while (queue.length > 0) {
      const [name, check] = queue.shift();
      try {
        await check();
        console.log(`ok: ${name}`);
      } catch (error) {
        failures.push(`${name}\n${error.message}`);
      }
    }
  }));
} finally {
  await browser.close();
}
if (failures.length > 0) throw new Error(`${failures.length} interaction checks failed:\n\n${failures.join("\n\n")}`);
