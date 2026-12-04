"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Film, Play } from "lucide-react";
import type { GalleryAsset } from "@/lib/gallery";

interface ProductionCardCoverProps {
  assets: GalleryAsset[];
  fallbackImage?: string;
  title: string;
  videoPoster?: string;
}

const SLIDESHOW_MS = 3000;

export function ProductionCardCover({
  assets,
  fallbackImage,
  title,
  videoPoster,
}: ProductionCardCoverProps) {
  const items = useMemo<GalleryAsset[]>(() => {
    if (assets.length > 0) return assets;
    if (fallbackImage) {
      return [{ url: fallbackImage, name: title, type: "image", index: 0 }];
    }
    return [];
  }, [assets, fallbackImage, title]);

  const itemKey = items.map((item) => item.url).join("|");
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setActiveIndex(0);
  }, [itemKey]);

  useEffect(() => {
    if (items.length <= 1) return;

    const id = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, SLIDESHOW_MS);

    return () => window.clearInterval(id);
  }, [itemKey, items.length]);

  const activeAsset = items[activeIndex % items.length] || items[0];
  const poster =
    videoPoster && activeAsset?.type === "video" && videoPoster !== activeAsset.url
      ? videoPoster
      : undefined;

  return (
    <div className="absolute inset-0">
      {activeAsset?.type === "video" ? (
        poster ? (
          <Image
            key={`${activeAsset.url}-${poster}`}
            src={poster}
            alt={`${title} — production by Upmark`}
            fill
            sizes="(max-width: 640px) 92vw, (max-width: 1280px) 45vw, 32vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
          />
        ) : (
          <div
            key={activeAsset.url}
            className="flex h-full w-full flex-col items-center justify-center gap-3 bg-[#111111] text-white/55"
          >
            <span className="flex h-16 w-16 items-center justify-center rounded-full border border-white/20 bg-white/5">
              <Play size={28} fill="currentColor" />
            </span>
            <span className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.24em]">
              <Film size={13} /> Motion
            </span>
          </div>
        )
      ) : activeAsset?.type === "pdf" ? (
        <div
          key={activeAsset.url}
          className="flex h-full w-full flex-col justify-between bg-[#F5F1EB] p-5 text-[#0A0A0A] sm:p-7"
        >
          <div className="flex items-start justify-between gap-3">
            <span className="flex h-14 w-14 items-center justify-center rounded-xl bg-red-500/10 text-red-600">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6" />
                <path d="M16 13H8" />
                <path d="M16 17H8" />
              </svg>
            </span>
            <span className="rounded-full border border-black/15 px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.2em] text-black/55">
              PDF
            </span>
          </div>
          <div>
            <p className="line-clamp-2 text-lg font-semibold leading-snug sm:text-2xl">
              {activeAsset.name}
            </p>
            <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.24em] text-black/40">
              Project document
            </p>
          </div>
        </div>
      ) : activeAsset ? (
        <Image
          key={activeAsset.url}
          src={activeAsset.url}
          alt={`${title} — production by Upmark`}
          fill
          sizes="(max-width: 640px) 92vw, (max-width: 1280px) 45vw, 32vw"
          className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
        />
      ) : (
        <div className="h-full w-full bg-[#111111]" />
      )}

      {items.length > 1 && (
        <span className="absolute bottom-3 right-3 z-10 rounded-full border border-white/15 bg-black/45 px-2.5 py-1 text-[10px] font-bold tracking-wider text-white/85">
          {(activeIndex % items.length) + 1} / {items.length}
        </span>
      )}
    </div>
  );
}
