/**
 * Generate a unique filename for an image.
 */
export function generateFilename(
  word: string,
  variationIndex: number,
  style: string
): string {
  // Sanitize word - only ASCII for Supabase Storage compatibility
  const sanitizedWord = word
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_|_$/g, "")
    .substring(0, 30) || "image";

  const timestamp = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace("T", "_")
    .split(".")[0];

  return `${sanitizedWord}_${style}_${timestamp}_v${variationIndex}.png`;
}

/**
 * Get the download filename for an image, prefixing section label for text images.
 */
export function getDownloadFilename(image: {
  filename: string;
  sourceType?: string;
  sectionLabel?: string;
}): string {
  if (image.sourceType === "text" && image.sectionLabel) {
    const prefix = image.sectionLabel
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "_")
      .replace(/_+/g, "_")
      .replace(/^_|_$/g, "");
    if (prefix && !image.filename.startsWith(prefix)) {
      return `${prefix}_${image.filename}`;
    }
  }
  return image.filename;
}
