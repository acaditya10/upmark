import { auth } from "./firebase";

/**
 * Uploads a file to Cloudflare R2 via a presigned URL to bypass server payload limits (413 errors).
 * Uses XMLHttpRequest so callers can report real per-file upload progress.
 * @param file The file to upload.
 * @param onProgress Called with 0-100 while the body is being sent.
 * @returns The public URL of the uploaded file.
 */
export async function uploadToR2(
  file: File,
  onProgress?: (percent: number) => void
): Promise<string> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error("Must be logged in to upload files.");
  }

  const token = await user.getIdToken();

  // 1. Request a presigned URL from our API
  const presignResponse = await fetch("/api/upload", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      name: file.name,
      type: file.type,
      size: file.size,
    }),
  });

  if (!presignResponse.ok) {
    const errorData = await presignResponse.json().catch(() => ({}));
    throw new Error(errorData.error || "Failed to request upload URL");
  }

  const { uploadUrl, finalUrl } = await presignResponse.json();

  // 2. Upload the file directly to R2 using the presigned URL, with progress
  await new Promise<void>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", uploadUrl);
    xhr.setRequestHeader("Content-Type", file.type);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        onProgress?.(Math.min(100, Math.round((event.loaded / event.total) * 100)));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100);
        resolve();
      } else {
        reject(new Error(`Upload failed (${xhr.status})`));
      }
    };
    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.onabort = () => reject(new Error("Upload cancelled"));
    xhr.send(file);
  });

  // 3. Return the final public URL
  return finalUrl;
}
