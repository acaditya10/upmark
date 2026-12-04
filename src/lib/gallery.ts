import type { WorkItem } from "@/types";
import { isPdfUrl, isVideoUrl, mediaFileName } from "./media";

export type GalleryAssetType = "image" | "video" | "pdf";

export interface GalleryAsset {
  url: string;
  name: string;
  type: GalleryAssetType;
  index: number;
}

export interface GalleryAssetCounts {
  image: number;
  video: number;
  pdf: number;
  total: number;
}

type GallerySource = Pick<
  WorkItem,
  | "galleryUrls"
  | "galleryNames"
  | "imageUrl"
  | "mediaUrl"
  | "productionCardPreviewUrls"
>;

function getAssetType(url: string): GalleryAssetType {
  if (isPdfUrl(url)) return "pdf";
  if (isVideoUrl(url)) return "video";
  return "image";
}

function makeAsset(
  url: string,
  index: number,
  displayName?: string
): GalleryAsset {
  return {
    url,
    name: displayName?.trim() || mediaFileName(url),
    type: getAssetType(url),
    index,
  };
}

/** Returns the production gallery assets, including legacy single-media items. */
export function getGalleryAssets(item: GallerySource): GalleryAsset[] {
  const urls = (item.galleryUrls || []).filter(Boolean);

  if (urls.length === 0) {
    const fallback = item.imageUrl || item.mediaUrl;
    return fallback ? [makeAsset(fallback, 0)] : [];
  }

  return urls.map((url, index) =>
    makeAsset(url, index, item.galleryNames?.[index])
  );
}

/** Returns assets selected for the production card preview; falls back to the first gallery asset. */
export function getProductionCardAssets(
  item: GallerySource,
  galleryAssets = getGalleryAssets(item)
): GalleryAsset[] {
  if (galleryAssets.length === 0) return [];

  const selectedUrls = (item.productionCardPreviewUrls || []).filter(Boolean);
  if (selectedUrls.length === 0) return [galleryAssets[0]];

  const selected = galleryAssets.filter((asset) => selectedUrls.includes(asset.url));

  return selected.length > 0 ? selected : [galleryAssets[0]];
}

export function getGalleryAssetCounts(assets: GalleryAsset[]): GalleryAssetCounts {
  return assets.reduce<GalleryAssetCounts>(
    (counts, asset) => {
      counts[asset.type] += 1;
      counts.total += 1;
      return counts;
    },
    { image: 0, video: 0, pdf: 0, total: 0 }
  );
}
