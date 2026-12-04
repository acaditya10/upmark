/**
 * Shared helpers for detecting and labelling media URLs stored in R2.
 * Handles query strings / hashes so `.pdf?token=...` is still recognised.
 */

export function isVideoUrl(url: string): boolean {
  return /\.(mp4|webm|ogg|mov)(?:[?#].*)?$/i.test(url);
}

export function isPdfUrl(url: string): boolean {
  return /\.pdf(?:[?#].*)?$/i.test(url);
}

/** Human-readable file name from a public URL. */
export function mediaFileName(url: string): string {
  try {
    const pathname = new URL(url, "https://placeholder.local").pathname;
    const name = decodeURIComponent(pathname.split("/").pop() || "");
    // Strip the UUID prefix added by the upload route for a cleaner label.
    return name.replace(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}-/i, "") || "Document";
  } catch {
    return "Document";
  }
}

/** Embeds the PDF as a clean page without the viewer's own chrome. */
export function pdfViewerSrc(url: string): string {
  return `${url.split("#")[0]}#view=FitH&toolbar=0&navpanes=0&statusbar=0`;
}
