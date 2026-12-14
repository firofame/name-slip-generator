export const ACCEPTED_PHOTO_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024;

/** Returns a user-facing error message, or null when the file is an acceptable photo. */
export function validatePhotoFile(file: { type: string; size: number }): string | null {
  if (!ACCEPTED_PHOTO_TYPES.includes(file.type)) {
    return 'Please choose a PNG, JPG or WEBP image.';
  }
  if (file.size > MAX_PHOTO_BYTES) {
    return `That photo is ${(file.size / 1024 / 1024).toFixed(1)} MB; the limit is 10 MB.`;
  }
  if (file.size === 0) return 'That file is empty.';
  return null;
}
