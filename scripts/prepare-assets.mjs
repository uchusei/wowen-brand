import { execFile } from "node:child_process";
import { copyFile, mkdir, readFile, readdir, rm, stat, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { promisify } from "node:util";
import sharp from "sharp";
import { geistIcons, renderIcon } from "../design-system/render-icon.mjs";
import { iconSlug } from "../lib/icon-slug.ts";
import { packageFile } from "../lib/package.ts";
import { createZip } from "./zip-utils.mjs";
import { typefaceFiles } from "../lib/typeface.ts";

const root = process.cwd();
const downloads = resolve(root, "public", "downloads");
const logoSourceDirectory = resolve(root, "brand-assets", "logos");
const faviconSource = resolve(root, "brand-assets", "favicons");
const faviconDownloads = resolve(downloads, "favicons");
const iconDownloads = resolve(downloads, "icons");
const sloganSource = resolve(root, "brand-assets", "slogans");
const sloganDownloads = resolve(downloads, "slogans");
const avatarSourceDirectory = resolve(root, "brand-assets", "avatar");
const avatarDownloads = resolve(downloads, "avatar");
const imagerySource = resolve(root, "brand-assets", "imagery");
const imageryDownloads = resolve(downloads, "imagery");
const repoImageSource = resolve(root, "brand-assets", "repo-images");
const repoImageDownloads = resolve(downloads, "repo-images");
const emailSignatureImage = "wowen-email-signature.png";
const primaryLogoFiles = [
  "wowen-logo.svg",
  "wowen-icon-and-logo.svg",
  "wowen-icon.svg",
  "wowen-w-icon.svg",
];
const additionalLogoFiles = [
  { source: "wowen-logo-legacy.svg", archiveDirectory: "Legacy" },
  { source: "wowen-logo-tech.svg", archiveDirectory: "WOWEN Tech" },
];
const avatarSource = "profile-picture.svg";
const repoImageFiles = [
  "repo-image-default.svg",
  "repo-image-default-two-authors.svg",
  "repo-image-double.svg",
];
const whiteVariants = primaryLogoFiles.map((file) => ({
  source: file,
  destination: file.replace(".svg", "-white.svg"),
}));

function renderIconSvg(name, Icon) {
  const svg = renderIcon(name, Icon).replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" role="img" ');
  return `<?xml version="1.0" encoding="UTF-8"?>
${svg}
`;
}

await mkdir(downloads, { recursive: true });
await mkdir(faviconDownloads, { recursive: true });
await rm(sloganDownloads, { recursive: true, force: true });
await mkdir(sloganDownloads, { recursive: true });
await rm(avatarDownloads, { recursive: true, force: true });
await mkdir(avatarDownloads, { recursive: true });
await rm(repoImageDownloads, { recursive: true, force: true });
await mkdir(repoImageDownloads, { recursive: true });
await mkdir(imageryDownloads, { recursive: true });
await rm(iconDownloads, { recursive: true, force: true });
await mkdir(iconDownloads, { recursive: true });

for (const file of primaryLogoFiles) {
  const source = resolve(logoSourceDirectory, file);
  const info = await stat(source);
  if (!info.isFile() || info.size === 0) {
    throw new Error(`Missing or empty source asset: ${file}`);
  }
  await copyFile(source, resolve(downloads, file));
}

await sharp(resolve(logoSourceDirectory, "wowen-icon-and-logo.svg"), { density: 300 })
  .resize({ width: 696 })
  .png()
  .toFile(resolve(downloads, emailSignatureImage));

const socialLogo = await sharp(resolve(logoSourceDirectory, "wowen-icon-and-logo.svg"), { density: 300 })
  .resize({ width: 640 })
  .png()
  .toBuffer();
await sharp({ create: { width: 1200, height: 630, channels: 3, background: "#fafafa" } })
  .composite([{ input: socialLogo, gravity: "centre" }])
  .png()
  .toFile(resolve(root, "public", "og-image.png"));

for (const { source } of additionalLogoFiles) {
  const sourcePath = resolve(logoSourceDirectory, source);
  const info = await stat(sourcePath);
  if (!info.isFile() || info.size === 0) {
    throw new Error(`Missing or empty additional logo asset: ${source}`);
  }
  await copyFile(sourcePath, resolve(downloads, source));
}

for (const { source, destination } of whiteVariants) {
  const svg = await readFile(resolve(logoSourceDirectory, source), "utf8");
  const whiteSvg = svg
    .replaceAll('fill="#171717"', 'fill="__WOWEN_DARK__"')
    .replaceAll('fill="black"', 'fill="__WOWEN_DARK__"')
    .replaceAll('fill="white"', 'fill="#171717"')
    .replaceAll('fill="__WOWEN_DARK__"', 'fill="#FFFFFF"');
  await writeFile(resolve(downloads, destination), whiteSvg);
}

const faviconFiles = (await readdir(faviconSource)).sort();
for (const file of faviconFiles) {
  await copyFile(resolve(faviconSource, file), resolve(faviconDownloads, file));
}

const sloganFiles = (await readdir(sloganSource)).filter((file) => file.endsWith(".svg")).sort();
for (const file of sloganFiles) {
  await copyFile(resolve(sloganSource, file), resolve(sloganDownloads, file));
}

const avatarSvg = await readFile(resolve(avatarSourceDirectory, avatarSource), "utf8");
await writeFile(resolve(avatarDownloads, avatarSource), avatarSvg);
const avatarSubjectMatch = avatarSvg.match(/<image[^>]+xlink:href="data:image\/(?:png|webp);base64,([^"]+)"/);
if (!avatarSubjectMatch) throw new Error("The avatar template is missing its embedded transparent subject image.");
await writeFile(resolve(avatarDownloads, "avatar-subject.webp"), Buffer.from(avatarSubjectMatch[1], "base64"));

await copyFile(resolve(imagerySource, "blue-marble.jpg"), resolve(imageryDownloads, "blue-marble.jpg"));

for (const file of repoImageFiles) {
  const sourcePath = resolve(repoImageSource, file);
  const info = await stat(sourcePath);
  if (!info.isFile() || info.size === 0) throw new Error(`Missing or empty repo image template: ${file}`);
  await copyFile(sourcePath, resolve(repoImageDownloads, file));
}

// The image tools draw text as outlines from these files. See lib/typeface.ts.
const fontDownloads = resolve(downloads, "fonts");
await rm(fontDownloads, { recursive: true, force: true });
await mkdir(fontDownloads, { recursive: true });
for (const file of Object.values(typefaceFiles)) {
  await copyFile(resolve(root, "node_modules", "geist", "dist", "fonts", file.startsWith("GeistMono") ? "geist-mono" : "geist-sans", file), resolve(fontDownloads, file));
}

const generatedIcons = [];
for (const [name, Icon] of geistIcons) {
  const file = `${iconSlug(name)}.svg`;
  const data = renderIconSvg(name, Icon);
  await writeFile(resolve(iconDownloads, file), data);
  generatedIcons.push({ name, file, data });
}

const iconReadme = [
  "WOWEN Icon Library",
  "",
  `This package contains ${generatedIcons.length} monochrome SVG exports from geist-icons.`,
  "",
  "In React, use the same icons from the WOWEN package:",
  'import { ArrowRight } from "@wowen/design-system/icons";',
  "<ArrowRight />",
  "",
  "SVG files use currentColor so they inherit the surrounding text color.",
].join("\n");

const iconZipEntries = [
  { name: "WOWEN Icon Library/README.txt", data: iconReadme },
  ...generatedIcons.map(({ file, data }) => ({ name: `WOWEN Icon Library/SVG/${file}`, data })),
];

await writeFile(resolve(downloads, "WOWEN-Icon-Library.zip"), createZip(iconZipEntries));

for (const file of [
  "favicon.ico",
  "favicon.svg",
  "favicon-16x16.png",
  "favicon-32x32.png",
  "apple-touch-icon.png",
  "android-chrome-192x192.png",
  "android-chrome-512x512.png",
  "site.webmanifest",
  "browserconfig.xml",
]) {
  await copyFile(resolve(faviconSource, file), resolve(root, "public", file));
}

// The installable package. Older versions are removed, because only the current one is linked.
for (const file of await readdir(downloads)) {
  if (file.endsWith(".tgz")) await rm(resolve(downloads, file));
}
await promisify(execFile)("npm", ["pack", "--workspace", "@wowen/design-system", "--pack-destination", downloads], { cwd: root });
if (!(await stat(resolve(downloads, packageFile))).isFile()) throw new Error(`npm pack did not create ${packageFile}`);

const zipEntries = [];
zipEntries.push({
  name: "WOWEN Brand Assets/README.txt",
  data: await readFile(resolve(root, "brand-assets", "README.txt")),
});

for (const file of primaryLogoFiles) {
  zipEntries.push({
    name: `WOWEN Brand Assets/Logotypes/Dark/${file}`,
    data: await readFile(resolve(downloads, file)),
  });
  zipEntries.push({
    name: `WOWEN Brand Assets/Logotypes/White/${file}`,
    data: await readFile(resolve(downloads, file.replace(".svg", "-white.svg"))),
  });
}

for (const { source, archiveDirectory } of additionalLogoFiles) {
  zipEntries.push({
    name: `WOWEN Brand Assets/${archiveDirectory}/${source}`,
    data: await readFile(resolve(downloads, source)),
  });
}

zipEntries.push({
  name: `WOWEN Brand Assets/Email Signature/${emailSignatureImage}`,
  data: await readFile(resolve(downloads, emailSignatureImage)),
});

for (const file of faviconFiles) {
  zipEntries.push({
    name: `WOWEN Brand Assets/Favicons/${file}`,
    data: await readFile(resolve(faviconSource, file)),
  });
}

for (const file of sloganFiles) {
  zipEntries.push({
    name: `WOWEN Brand Assets/Slogans/${file}`,
    data: await readFile(resolve(sloganSource, file)),
  });
}

zipEntries.push({
  name: `WOWEN Brand Assets/Avatar/${avatarSource}`,
  data: avatarSvg,
});
zipEntries.push({
  name: "WOWEN Brand Assets/Avatar/avatar-subject.webp",
  data: await readFile(resolve(avatarDownloads, "avatar-subject.webp")),
});

for (const file of repoImageFiles) {
  zipEntries.push({
    name: `WOWEN Brand Assets/Repo Images/${file}`,
    data: await readFile(resolve(repoImageDownloads, file)),
  });
}

zipEntries.push({
  name: "WOWEN Brand Assets/Icons/README.txt",
  data: iconReadme,
});
for (const { file, data } of generatedIcons) {
  zipEntries.push({
    name: `WOWEN Brand Assets/Icons/SVG/${file}`,
    data,
  });
}

await writeFile(resolve(downloads, "WOWEN-Brand-Assets.zip"), createZip(zipEntries));

console.log(
  `Prepared ${primaryLogoFiles.length} primary, ${whiteVariants.length} white, and ${additionalLogoFiles.length} additional WOWEN SVG assets, ${faviconFiles.length} favicon files, ${sloganFiles.length} slogan SVGs, one avatar template, ${repoImageFiles.length} repo image templates, ${generatedIcons.length} icon SVGs, two ZIP packages, and the npm package.`,
);
