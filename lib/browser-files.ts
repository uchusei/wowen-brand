export const imageFileTypes = "image/png,image/jpeg,image/webp,image/avif,image/svg+xml";
export const imageFileError = "That image could not be read. Use a PNG, JPG, WebP, AVIF, or SVG file.";

/** Formats that every common design tool can open when they are embedded in an SVG. */
const portableTypes = ["image/png", "image/jpeg", "image/svg+xml"];

function blobAsDataUrl(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

/** Files that end up inside an exported SVG have to be part of it, because an image cannot load other files. */
export async function fetchDataUrl(path: string) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return blobAsDataUrl(await response.blob());
}

export async function fetchText(path: string) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return response.text();
}

export function svgBlob(svg: string) {
  return new Blob([svg], { type: "image/svg+xml;charset=utf-8" });
}

export async function renderPng(svg: string, width: number, height: number) {
  const url = URL.createObjectURL(svgBlob(svg));
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    canvas.getContext("2d")?.drawImage(image, 0, 0, width, height);
    return await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("The PNG could not be created"))), "image/png");
    });
  } finally {
    URL.revokeObjectURL(url);
  }
}

/** Decodes a chosen file, so that a broken or unsupported image is rejected before it reaches the artwork. */
export async function readImageFile(file: File) {
  if (!imageFileTypes.split(",").includes(file.type)) throw new Error(`Unsupported image type: ${file.type}`);
  const source = await blobAsDataUrl(file);
  const image = new Image();
  image.src = source;
  await image.decode();
  if (portableTypes.includes(file.type)) return source;

  const canvas = document.createElement("canvas");
  canvas.width = image.naturalWidth;
  canvas.height = image.naturalHeight;
  canvas.getContext("2d")?.drawImage(image, 0, 0);
  return canvas.toDataURL("image/png");
}

/** Revoking in the same task can cancel a download or an image before the browser has read the file. */
export function releaseUrl(url: string) {
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

export function downloadBlob(blob: Blob, fileName: string) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  link.click();
  releaseUrl(url);
}
