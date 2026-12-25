/** Longest side of a picture that goes into a graphic. Enough for every format, and small enough to work with. */
export const largestSide = 2400;

export async function loadImage(source: string) {
  const image = new Image();
  image.src = source;
  await image.decode();
  return image;
}

export function createCanvas(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("The browser cannot read the picture");
  return { canvas, context };
}
