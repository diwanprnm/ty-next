/**
 * Reads a picked file, scales it to fit a box, and returns a JPEG data URL.
 *
 * A screenshot can be several MB; localStorage caps out near 5 MB per origin,
 * so every image goes through here before it is stored. 900px wide keeps a
 * full phone screenshot readable when opened.
 */
export const MAX_UPLOAD_BYTES = 12 * 1024 * 1024;

export async function compressImage(
  file: File,
  maxEdge = 900,
  quality = 0.82,
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("That file is not an image.");
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    throw new Error("That image is over 12 MB. Use a smaller one.");
  }

  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, maxEdge / Math.max(bitmap.width, bitmap.height));
  const width = Math.round(bitmap.width * scale);
  const height = Math.round(bitmap.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("This browser cannot resize the image.");
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  return canvas.toDataURL("image/jpeg", quality);
}
