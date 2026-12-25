/** "contain" shows the whole portrait. "cover" fills the circle, for portraits that are cut off by their own edge. */
export type AvatarFit = "contain" | "cover";

/** The approved WOWEN portrait, a complete cut-out. */
export const defaultPortrait = "/downloads/avatar/avatar-subject.webp";
export const defaultAvatarFit: AvatarFit = "contain";

const sampleSize = 256;
const visibleAlpha = 24;

async function loadImage(source: string) {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}

function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("The browser cannot read the picture");
  return { canvas, context };
}

async function readPixels(source: string) {
  const image = await loadImage(source);

  const scale = sampleSize / Math.max(image.naturalWidth, image.naturalHeight);
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const { context } = createCanvas(width, height);
  context.drawImage(image, 0, 0, width, height);
  const { data } = context.getImageData(0, 0, width, height);
  return { width, height, isVisible: (x: number, y: number) => data[(y * width + x) * 4 + 3] > visibleAlpha };
}

/**
 * A portrait that is cut off by the edge of its file, such as hair cropped flat at the top, would show that cut
 * as a straight line inside the circle. This samples the picture the way "contain" places it and looks for it.
 */
export async function avatarFit(source: string): Promise<AvatarFit> {
  const { width, height, isVisible } = await readPixels(source);
  const left = Math.round((sampleSize - width) / 2);
  const top = sampleSize - height;
  const radius = sampleSize / 2;
  const isVisibleCut = (x: number, y: number) => (
    isVisible(x, y) &&
    // One pixel of tolerance: an edge that only touches the circle is not visible.
    Math.hypot(left + x + 0.5 - radius, top + y + 0.5 - radius) < radius - 1
  );
  for (let x = 0; x < width; x += 1) if (isVisibleCut(x, 0) || isVisibleCut(x, height - 1)) return "cover";
  for (let y = 0; y < height; y += 1) if (isVisibleCut(0, y) || isVisibleCut(width - 1, y)) return "cover";
  return "contain";
}

/** A cut-out has nothing in its upper corners. A photo fills them. */
export async function isCutOut(source: string) {
  const { width, isVisible } = await readPixels(source);
  return !isVisible(0, 0) && !isVisible(width - 1, 0);
}

const largestSide = 2400;

/** Draws a portrait in a square the way .avatar-preview img in the site's styles places it. */
function drawPortrait(context: CanvasRenderingContext2D, image: HTMLImageElement, size: number, fit: AvatarFit) {
  const { naturalHeight: height, naturalWidth: width } = image;
  const scale = size / (fit === "contain" ? Math.max(width, height) : Math.min(width, height));
  context.imageSmoothingQuality = "high";
  context.drawImage(image, (size - width * scale) / 2, fit === "contain" ? size - height * scale : 0, width * scale, height * scale);
}

function portraitSide({ naturalHeight, naturalWidth }: HTMLImageElement, fit: AvatarFit, smallestSize: number) {
  const side = fit === "contain" ? Math.max(naturalWidth, naturalHeight) : Math.min(naturalWidth, naturalHeight);
  return Math.round(Math.min(Math.max(side, smallestSize), smallestSize * 2, largestSide));
}

/** How far into the circle a soft edge can reach, as a share of the radius. */
const softEdge = 0.02;

/**
 * A portrait that is already cut to a circle, such as a downloaded avatar, ends exactly where it is cut again. The
 * background color would then show as a thin border around it. This continues the picture straight out past the
 * circle, so that both cuts go through the portrait. Pictures without see-through parts are returned as they are.
 */
export async function extendPastCircle(source: string, fit: AvatarFit, smallestSize: number) {
  const image = await loadImage(source);
  const size = portraitSide(image, fit, smallestSize);
  const { canvas, context } = createCanvas(size, size);
  drawPortrait(context, image, size, fit);
  const pixels = context.getImageData(0, 0, size, size);
  const { data } = pixels;
  const radius = size / 2;
  const edge = radius * (1 - softEdge);
  const originalAlpha = Uint8Array.from({ length: size * size }, (_, index) => data[index * 4 + 3]);
  let isExtended = false;
  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const target = (y * size + x) * 4;
      if (data[target + 3] === 255) continue;
      const fromCenterX = x + 0.5 - radius;
      const fromCenterY = y + 0.5 - radius;
      const distance = Math.hypot(fromCenterX, fromCenterY);
      // Walks towards the center, from the circle to the first pixel that is not see-through.
      for (let reach = Math.min(distance, radius) - 1; reach >= edge; reach -= 1) {
        const share = reach / distance;
        const from = (Math.floor(radius + fromCenterY * share) * size + Math.floor(radius + fromCenterX * share)) * 4;
        if (originalAlpha[from / 4] !== 255) continue;
        data.copyWithin(target, from, from + 4);
        isExtended = true;
        break;
      }
    }
  }
  if (!isExtended) return source;
  context.putImageData(pixels, 0, 0);
  return canvas.toDataURL("image/png");
}

/**
 * Puts a portrait and its background color in one square picture. Design tools soften the edge of every layer on
 * its own, so a color under a photo would show around the photo where both are cut to a circle.
 */
export async function flattenPortrait(source: string, background: string, fit: AvatarFit, smallestSize: number) {
  const image = await loadImage(source);
  const size = portraitSide(image, fit, smallestSize);
  const { canvas, context } = createCanvas(size, size);
  context.fillStyle = background;
  context.fillRect(0, 0, size, size);
  drawPortrait(context, image, size, fit);
  return canvas.toDataURL("image/png");
}

/** The same picture in black and white, and no larger than a post needs. */
export async function blackAndWhite(source: string, hasTransparency: boolean) {
  const image = await loadImage(source);
  const scale = Math.min(1, largestSide / Math.max(image.naturalWidth, image.naturalHeight));
  const width = Math.max(1, Math.round(image.naturalWidth * scale));
  const height = Math.max(1, Math.round(image.naturalHeight * scale));
  const { canvas, context } = createCanvas(width, height);
  context.drawImage(image, 0, 0, width, height);
  const pixels = context.getImageData(0, 0, width, height);
  const { data } = pixels;
  for (let index = 0; index < data.length; index += 4) {
    const light = 0.2126 * data[index] + 0.7152 * data[index + 1] + 0.0722 * data[index + 2];
    data.fill(light, index, index + 3);
  }
  context.putImageData(pixels, 0, 0);
  return hasTransparency ? canvas.toDataURL("image/png") : canvas.toDataURL("image/jpeg", 0.92);
}
