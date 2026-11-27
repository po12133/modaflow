export const ACCEPTED_IMAGE = /^image\/(jpeg|png|webp)$/;
export const MAX_INPUT_IMAGE_BYTES = 25 * 1024 * 1024;

interface PrepareOptions {
  maxSide: number;
  keepUnderBytes: number;
}

/**
 * Downscales camera photos in the browser before uploading (JPEG 85%): a 6 MB
 * photo becomes a few hundred KB, which matters on mobile data. The server
 * validates and re-encodes it anyway.
 */
export async function prepareImage(file: File, { maxSide, keepUnderBytes }: PrepareOptions): Promise<Blob> {
  try {
    const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
    const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
    if (scale === 1 && file.size <= keepUnderBytes && ACCEPTED_IMAGE.test(file.type)) {
      bitmap.close();
      return file;
    }
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    return await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("toBlob"))), "image/jpeg", 0.85),
    );
  } catch {
    return file;
  }
}
