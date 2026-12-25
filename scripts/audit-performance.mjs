import { readFile, stat } from "node:fs/promises";
import { resolve } from "node:path";
import * as iconLibrary from "@wowen/design-system/icons";

const root = process.cwd();
const out = resolve(root, "out");
const budgets = {
  iconsHtmlBytes: 500_000,
  routeJavaScriptBytes: 625_000,
  initialIconCards: 48,
  initialIconAssets: 48,
};
const iconCount = Object.keys(iconLibrary).length;

async function routeMetrics(route) {
  const htmlPath = resolve(out, route, "index.html");
  const html = await readFile(htmlPath, "utf8");
  const scriptSources = Array.from(html.matchAll(/<script[^>]+src="([^"]+)"/g), (match) => match[1]);
  let javaScriptBytes = 0;
  for (const source of scriptSources) {
    const file = resolve(out, source.replace(/^\//, ""));
    javaScriptBytes += (await stat(file)).size;
  }
  return {
    html,
    htmlBytes: Buffer.byteLength(html),
    javaScriptBytes,
    iconCards: (html.match(/class="icon-card"/g) ?? []).length,
    iconAssets: (html.match(/<img src="\/downloads\/icons\//g) ?? []).length,
  };
}

const icons = await routeMetrics("icons");
const logotypes = await routeMetrics("logotypes");
const introduction = await routeMetrics("introduction");
const colors = await routeMetrics("colors");
const typography = await routeMetrics("typography");
const emailSignature = await routeMetrics("email-signature");
const slogans = await routeMetrics("slogans");
const loadingDots = await routeMetrics("loading-dots");
const avatar = await routeMetrics("avatar");
const socialMedia = await routeMetrics("social-media");
const spacingAndGrid = await routeMetrics("spacing-and-grid");
const radiusAndMaterials = await routeMetrics("radius-and-materials");
const repositoryGraphics = await routeMetrics("repository-graphics");
const imagery = await routeMetrics("imagery");
const inputs = await routeMetrics("inputs");
const badgeAndPill = await routeMetrics("badge-and-pill");
const banner = await routeMetrics("banner");
const breadcrumbs = await routeMetrics("breadcrumbs");
const button = await routeMetrics("button");
const calendar = await routeMetrics("calendar");

if (icons.htmlBytes > budgets.iconsHtmlBytes) {
  throw new Error(`Icons HTML exceeds ${budgets.iconsHtmlBytes} bytes: ${icons.htmlBytes}`);
}
if (icons.javaScriptBytes > budgets.routeJavaScriptBytes) {
  throw new Error(`Icons JavaScript exceeds ${budgets.routeJavaScriptBytes} bytes: ${icons.javaScriptBytes}`);
}
if (icons.iconCards !== budgets.initialIconCards || icons.iconAssets !== budgets.initialIconAssets) {
  throw new Error(`Icons route must initially render ${budgets.initialIconCards} cards/assets: ${JSON.stringify(icons)}`);
}
if (!icons.html.includes(`Show all`) || !icons.html.includes(`of ${iconCount} icons`)) {
  throw new Error("Icons route is missing its progressive catalog control");
}
if (!logotypes.html.includes('loading="lazy"') || !logotypes.html.includes('fetchPriority="high"')) {
  throw new Error("Logotype images are missing eager/lazy loading priorities");
}
for (const [route, metrics] of Object.entries({ introduction, icons, logotypes, colors, typography, slogans, emailSignature, loadingDots, avatar, socialMedia, spacingAndGrid, radiusAndMaterials, repositoryGraphics, imagery, inputs, badgeAndPill, banner, breadcrumbs, button, calendar })) {
  if (metrics.javaScriptBytes > budgets.routeJavaScriptBytes) {
    throw new Error(`${route} JavaScript exceeds ${budgets.routeJavaScriptBytes} bytes: ${metrics.javaScriptBytes}`);
  }
  console.log(`${route}: ${metrics.htmlBytes} HTML bytes, ${metrics.javaScriptBytes} route JS bytes`);
}
