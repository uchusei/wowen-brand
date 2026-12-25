import { copyFile, mkdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import sharp from "sharp";

const root = process.cwd();
const logoSourceDirectory = resolve(root, "brand-assets", "logos");
const source = resolve(logoSourceDirectory, "wowen-icon.svg");
const pinnedSource = resolve(logoSourceDirectory, "wowen-w-icon.svg");
const output = resolve(root, "brand-assets", "favicons");
const sizes = [16, 32, 48, 64, 96, 128, 150, 180, 192, 256, 384, 512];

await mkdir(output, { recursive: true });

const sourceSvg = await readFile(source);
const generatedPngs = new Map();

for (const size of sizes) {
  const png = await sharp(sourceSvg, { density: 1024 })
    .resize(size, size, { fit: "contain" })
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();
  const filename = `favicon-${size}x${size}.png`;
  generatedPngs.set(size, png);
  await writeFile(resolve(output, filename), png);
}

function createIco(images) {
  const header = Buffer.alloc(6);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(1, 2);
  header.writeUInt16LE(images.length, 4);

  const directory = Buffer.alloc(images.length * 16);
  let offset = header.length + directory.length;

  images.forEach(({ size, data }, index) => {
    const entryOffset = index * 16;
    directory.writeUInt8(size === 256 ? 0 : size, entryOffset);
    directory.writeUInt8(size === 256 ? 0 : size, entryOffset + 1);
    directory.writeUInt8(0, entryOffset + 2);
    directory.writeUInt8(0, entryOffset + 3);
    directory.writeUInt16LE(1, entryOffset + 4);
    directory.writeUInt16LE(32, entryOffset + 6);
    directory.writeUInt32LE(data.length, entryOffset + 8);
    directory.writeUInt32LE(offset, entryOffset + 12);
    offset += data.length;
  });

  return Buffer.concat([header, directory, ...images.map(({ data }) => data)]);
}

await writeFile(
  resolve(output, "favicon.ico"),
  createIco([16, 32, 48].map((size) => ({ size, data: generatedPngs.get(size) }))),
);

await copyFile(source, resolve(output, "favicon.svg"));
await copyFile(pinnedSource, resolve(output, "safari-pinned-tab.svg"));
await writeFile(resolve(output, "apple-touch-icon.png"), generatedPngs.get(180));
await writeFile(resolve(output, "android-chrome-192x192.png"), generatedPngs.get(192));
await writeFile(resolve(output, "android-chrome-512x512.png"), generatedPngs.get(512));
await writeFile(resolve(output, "mstile-150x150.png"), generatedPngs.get(150));

await writeFile(
  resolve(output, "site.webmanifest"),
  `${JSON.stringify(
    {
      name: "WOWEN",
      short_name: "WOWEN",
      start_url: "/",
      scope: "/",
      icons: [
        { src: "android-chrome-192x192.png", sizes: "192x192", type: "image/png" },
        { src: "android-chrome-512x512.png", sizes: "512x512", type: "image/png" },
      ],
      theme_color: "#171717",
      background_color: "#fafafa",
      display: "standalone",
    },
    null,
    2,
  )}\n`,
);

await writeFile(
  resolve(output, "browserconfig.xml"),
  `<?xml version="1.0" encoding="utf-8"?>\n<browserconfig>\n  <msapplication>\n    <tile>\n      <square150x150logo src="mstile-150x150.png" />\n      <TileColor>#171717</TileColor>\n    </tile>\n  </msapplication>\n</browserconfig>\n`,
);

await writeFile(
  resolve(output, "README.txt"),
  `WOWEN favicon package\n\nGenerated from the approved circular WOWEN icon.\n\nPNG sizes: 16, 32, 48, 64, 96, 128, 150, 180, 192, 256, 384, and 512 px.\nAlso included: favicon.ico, favicon.svg, apple-touch-icon.png, Android Chrome icons, Safari pinned-tab SVG, site.webmanifest, and browserconfig.xml.\n\nRecommended HTML:\n<link rel="icon" href="/brand/favicon.ico" sizes="any">\n<link rel="icon" href="/brand/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/brand/apple-touch-icon.png" sizes="180x180">\n<link rel="manifest" href="/brand/site.webmanifest">\n`,
);

console.log(`Generated ${sizes.length} PNG sizes and the complete WOWEN favicon package.`);
