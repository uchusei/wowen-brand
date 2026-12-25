export function escapeXml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

/**
 * Cuts one picture to a circle. Only ever give this a single picture: when a color and a photo are cut one after
 * the other, each gets its own soft edge and the color shows as a thin border. See flattenPortrait.
 */
export function circularPicture(id: string, source: string, x: number, y: number, size: number) {
  const radius = size / 2;
  return `<clipPath id="${id}"><circle cx="${x + radius}" cy="${y + radius}" r="${radius}"/></clipPath><image href="${source}" x="${x}" y="${y}" width="${size}" height="${size}" clip-path="url(#${id})"/>`;
}

function readSvg(source: string) {
  const opening = source.match(/<svg[^>]*>/)?.[0];
  const viewBox = opening?.match(/viewBox="0 0 ([\d.]+) ([\d.]+)"/);
  if (!opening || !viewBox) throw new Error("The artwork is not an SVG with a view box that starts at 0 0");
  return {
    width: Number(viewBox[1]),
    height: Number(viewBox[2]),
    content: source.slice(source.indexOf(opening) + opening.length, source.lastIndexOf("</svg>")),
  };
}

/** Height of an SVG file that is scaled to a width. */
export function scaledHeight(source: string, width: number) {
  const svg = readSvg(source);
  return (width * svg.height) / svg.width;
}

/** Places a finished SVG file inside another one, scaled to a width. */
export function placeSvg(source: string, x: number, y: number, width: number) {
  const { content, width: sourceWidth } = readSvg(source);
  return `<g fill="none" transform="translate(${x} ${y}) scale(${Number((width / sourceWidth).toFixed(5))})">${content}</g>`;
}
