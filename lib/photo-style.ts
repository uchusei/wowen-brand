import { createCanvas, largestSide, loadImage } from "./canvas";

export type PhotoStyle = { isBlackAndWhite: boolean; hasContrast: boolean; hasGrain: boolean };
type PhotoSize = { width: number; height: number };

/** Everything darker or lighter than the input levels loses its detail. The output levels keep black and white soft. */
export const contrastLevels = { input: { black: 20, white: 210 }, output: { black: 30, white: 240 } } as const;

/** The grain follows the size of the picture, so that it looks equally coarse on every photo and post. */
export const grainOpacity = 0.16;
export const grainDots = 1400;
const grayShare = 0.5;

const contrastTable = Uint8ClampedArray.from({ length: 256 }, (_, value) => {
  const { input, output } = contrastLevels;
  const share = Math.min(1, Math.max(0, (value - input.black) / (input.white - input.black)));
  return output.black + share * (output.white - output.black);
});

/** The same numbers every time, so that a download has exactly the grain of its preview. */
function repeatableRandom() {
  let state = 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Dots in black, white, and strong colors. Drawn over a picture with the opacity of the grain. */
function drawGrain(pictureWidth: number, pictureHeight: number) {
  const dotSize = Math.max(1, Math.max(pictureWidth, pictureHeight) / grainDots);
  const width = Math.ceil(pictureWidth / dotSize);
  const height = Math.ceil(pictureHeight / dotSize);
  const { canvas, context } = createCanvas(width, height);
  const pixels = context.createImageData(width, height);
  const { data } = pixels;
  const random = repeatableRandom();
  const tone = () => (random() < 0.5 ? 0 : 255);
  for (let index = 0; index < data.length; index += 4) {
    const isGray = random() < grayShare;
    const red = tone();
    data[index] = red;
    data[index + 1] = isGray ? red : tone();
    data[index + 2] = isGray ? red : tone();
    data[index + 3] = 255;
  }
  context.putImageData(pixels, 0, 0);
  return canvas;
}

/** The grain as a picture, for a graphic that places it between its background and its text. */
export function grainPicture(width: number, height: number) {
  return drawGrain(width, height).toDataURL("image/png");
}

/** The size of the photo itself, unless it has to go into a graphic that is smaller. */
function ownSize({ naturalHeight, naturalWidth }: HTMLImageElement): PhotoSize {
  const scale = Math.min(1, largestSide / Math.max(naturalWidth, naturalHeight));
  return { width: Math.max(1, Math.round(naturalWidth * scale)), height: Math.max(1, Math.round(naturalHeight * scale)) };
}

/** With a size, the photo fills it from the middle, and what is outside is cut off. */
async function drawPhoto(source: string, { hasContrast, hasGrain, isBlackAndWhite }: PhotoStyle, size?: PhotoSize) {
  const image = await loadImage(source);
  const { height, width } = size ?? ownSize(image);
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const drawnWidth = image.naturalWidth * scale;
  const drawnHeight = image.naturalHeight * scale;
  const { canvas, context } = createCanvas(width, height);
  context.imageSmoothingQuality = "high";
  context.drawImage(image, (width - drawnWidth) / 2, (height - drawnHeight) / 2, drawnWidth, drawnHeight);
  const pixels = context.getImageData(0, 0, width, height);
  const { data } = pixels;
  let hasTransparency = false;
  for (let index = 0; index < data.length; index += 4) {
    if (data[index + 3] < 255) hasTransparency = true;
    if (isBlackAndWhite) {
      data.fill(0.2126 * data[index] + 0.7152 * data[index + 1] + 0.0722 * data[index + 2], index, index + 3);
    }
    if (hasContrast) {
      for (let channel = index; channel < index + 3; channel += 1) data[channel] = contrastTable[data[channel]];
    }
  }
  context.putImageData(pixels, 0, 0);
  if (hasGrain) {
    // Only on the photo itself, not on the see-through parts of a cut-out.
    context.globalCompositeOperation = "source-atop";
    context.globalAlpha = grainOpacity;
    context.drawImage(drawGrain(width, height), 0, 0, width, height);
  }
  return { canvas, type: hasTransparency ? "image/png" : "image/jpeg" };
}

const jpegQuality = 0.92;

/** A photo to place in a graphic. */
export async function styledPhoto(source: string, style: PhotoStyle) {
  if (!Object.values(style).includes(true)) return source;
  const { canvas, type } = await drawPhoto(source, style);
  return canvas.toDataURL(type, jpegQuality);
}

/** A photo to download, in the size it is needed. A cut-out stays see-through, which takes a PNG. */
export async function styledPhotoFile(source: string, style: PhotoStyle, size: PhotoSize) {
  const { canvas, type } = await drawPhoto(source, style, size);
  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob((file) => (file ? resolve(file) : reject(new Error("The photo could not be created"))), type, jpegQuality);
  });
  return { blob, extension: type === "image/png" ? "png" : "jpg" };
}
