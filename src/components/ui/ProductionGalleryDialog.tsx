"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  FileText,
  Film,
  GalleryHorizontalEnd,
  Image as ImageIcon,
  Info,
  LayoutGrid,
  Play,
  X,
} from "lucide-react";
import {
  getGalleryAssetCounts,
  getGalleryAssets,
  type GalleryAsset,
  type GalleryAssetType,
} from "@/lib/gallery";
import { pdfViewerSrc } from "@/lib/media";
import type { WorkItem } from "@/types";

interface ProductionGalleryDialogProps {
  open: boolean;
  item: WorkItem | null;
  detailFields?: { label: string; value: string }[];
  onClose: () => void;
}

type GalleryFilter = "all" | GalleryAssetType;
type GalleryMode = "stage" | "grid";

const FILTERS: { key: GalleryFilter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "image", label: "Stills" },
  { key: "video", label: "Motion" },
  { key: "pdf", label: "Docs" },
];

function pad(value: number): string {
  return value.toString().padStart(2, "0");
}

function AssetTypeIcon({ type, size = 14 }: { type: GalleryAssetType; size?: number }) {
  if (type === "video") return <Film size={size} />;
  if (type === "pdf") return <FileText size={size} />;
  return <ImageIcon size={size} />;
}

function StageMedia({ asset, title }: { asset: GalleryAsset; title: string }) {
  if (asset.type === "pdf") {
    return (
      <div className="flex h-full w-full flex-col bg-[#F5F1EB] text-[#0A0A0A]">
        <div className="flex shrink-0 items-center justify-between gap-3 border-b border-black/10 bg-white px-4 py-3 sm:px-5">
          <div className="flex min-w-0 items-center gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-red-500/10 text-red-600">
              <FileText size={18} />
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{asset.name}</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/45">
                PDF Document
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={asset.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-md border border-black/15 px-2.5 py-1.5 text-xs font-medium transition-colors hover:bg-black/5"
            >
              <ExternalLink size={14} /> Open
            </a>
            <a
              href={asset.url}
              download
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Download ${asset.name}`}
              className="inline-flex items-center justify-center rounded-md border border-black/15 p-1.5 transition-colors hover:bg-black/5"
            >
              <Download size={14} />
            </a>
          </div>
        </div>
        <iframe
          src={pdfViewerSrc(asset.url)}
          title={`${title} — ${asset.name}`}
          className="min-h-0 w-full flex-1 bg-white"
        />
      </div>
    );
  }

  if (asset.type === "video") {
    return (
      <video
        key={asset.url}
        src={asset.url}
        controls
        playsInline
        className="h-full w-full object-contain"
      />
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      key={asset.url}
      src={asset.url}
      alt={asset.name}
      className="h-full w-full object-contain"
    />
  );
}

function GridTileMedia({ asset }: { asset: GalleryAsset }) {
  if (asset.type === "pdf") {
    return (
      <div className="flex h-full w-full flex-col justify-between bg-[#EFEAE1] p-3 text-[#0A0A0A] sm:p-4">
        <div className="flex items-start justify-between gap-2">
          <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/10 text-red-600 sm:h-12 sm:w-12">
            <FileText size={22} />
          </span>
          <span className="rounded-full border border-black/15 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.18em] text-black/60">
            PDF
          </span>
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-semibold sm:text-sm">{asset.name}</p>
          <p className="mt-1 text-[9px] font-bold uppercase tracking-[0.2em] text-black/40 sm:text-[10px]">
            Document
          </p>
        </div>
      </div>
    );
  }

  if (asset.type === "video") {
    return (
      <>
        <video
          src={`${asset.url}#t=0.1`}
          preload="metadata"
          muted
          playsInline
          className="h-full w-full object-cover"
        />
        <span className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/10">
          <span className="flex h-11 w-11 items-center justify-center rounded-full border border-white/40 bg-black/50 text-white backdrop-blur-md transition-transform duration-300 group-hover:scale-110">
            <Play size={18} fill="currentColor" />
          </span>
        </span>
      </>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset.url}
      alt={asset.name}
      loading="lazy"
      className="h-full w-full object-cover"
    />
  );
}

function GridGallery({
  assets,
  activeIndex,
  onSelect,
}: {
  assets: GalleryAsset[];
  activeIndex: number;
  onSelect: (index: number) => void;
}) {
  return (
    <div className="hide-scrollbar h-full w-full overflow-y-auto px-3 py-3 sm:px-6 sm:py-5">
      <div className="grid auto-rows-[minmax(140px,1fr)] grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-3 lg:grid-cols-4">
        {assets.map((asset, index) => {
          const featured = index === 0;
          const active = index === activeIndex;
          return (
            <button
              key={`${asset.url}-${asset.index}`}
              type="button"
              onClick={() => onSelect(index)}
              aria-label={`Open ${asset.name}`}
              className={`group relative overflow-hidden rounded-sm border bg-[#151515] transition-[border-color,transform] duration-300 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C401] ${
                featured ? "col-span-2 row-span-2" : ""
              } ${active ? "border-[#F4C401]" : "border-white/10 hover:border-white/30"}`}
            >
              <GridTileMedia asset={asset} />

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

              <span className="absolute left-2 top-2 flex items-center gap-1 rounded-full border border-white/15 bg-black/65 px-2 py-1 text-[9px] font-bold uppercase tracking-[0.16em] text-white/85 backdrop-blur-md">
                <AssetTypeIcon type={asset.type} size={11} />
                {asset.type === "image" ? "Stills" : asset.type === "video" ? "Motion" : "Docs"}
              </span>

              <span className="absolute bottom-2 left-2 right-2 hidden truncate text-left text-xs font-semibold text-white sm:block sm:opacity-0 sm:transition-opacity sm:duration-300 sm:group-hover:opacity-100">
                {asset.name}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function RailThumb({
  asset,
  active,
  position,
  onSelect,
}: {
  asset: GalleryAsset;
  active: boolean;
  position: number;
  onSelect: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onSelect}
      aria-label={`Open ${asset.name}`}
      className={`relative h-16 w-full shrink-0 overflow-hidden rounded-sm border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F4C401] lg:h-20 ${
        active ? "border-[#F4C401]" : "border-white/10 hover:border-white/40"
      }`}
    >
      {asset.type === "image" ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={asset.url}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="flex h-full w-full flex-col items-center justify-center gap-1 bg-[#171717] text-white/60">
          <AssetTypeIcon type={asset.type} size={18} />
          <span className="text-[9px] font-bold uppercase tracking-widest">
            {asset.type === "video" ? "Motion" : "PDF"}
          </span>
        </div>
      )}
      <span className="absolute bottom-0 right-0 bg-black/70 px-1.5 py-0.5 text-[9px] font-bold text-white">
        {pad(position + 1)}
      </span>
    </button>
  );
}

export function ProductionGalleryDialog({
  open,
  item,
  detailFields = [],
  onClose,
}: ProductionGalleryDialogProps) {
  const assets = useMemo(() => (item ? getGalleryAssets(item) : []), [item]);
  const counts = useMemo(() => getGalleryAssetCounts(assets), [assets]);
  const [mode, setMode] = useState<GalleryMode>("stage");
  const [filter, setFilter] = useState<GalleryFilter>("all");
  const [index, setIndex] = useState(0);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const visibleAssets = useMemo(
    () => (filter === "all" ? assets : assets.filter((asset) => asset.type === filter)),
    [assets, filter]
  );
  const activeIndex = Math.min(index, Math.max(visibleAssets.length - 1, 0));
  const activeAsset = visibleAssets[activeIndex];

  useEffect(() => {
    if (!open) return;

    // Reset to the project's preferred presentation each time it opens.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMode(item?.defaultGalleryMode === "grid" ? "grid" : "stage");
    setFilter("all");
    setIndex(0);
    setDetailsOpen(false);
  }, [open, item?.id, item?.title, item?.defaultGalleryMode]);

  const move = useCallback(
    (direction: number) => {
      if (visibleAssets.length <= 1) return;
      setIndex((current) => {
        const bounded = Math.min(current, visibleAssets.length - 1);
        return (bounded + direction + visibleAssets.length) % visibleAssets.length;
      });
    },
    [visibleAssets.length]
  );

  const handleKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (!open) return;
      if (event.key === "Escape") {
        onClose();
        return;
      }
      if (mode !== "stage") return;
      if (event.key === "ArrowRight") move(1);
      if (event.key === "ArrowLeft") move(-1);
    },
    [mode, move, onClose, open]
  );

  useEffect(() => {
    if (!open) return;

    document.addEventListener("keydown", handleKeyDown);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [handleKeyDown, open]);

  function handleFilterChange(nextFilter: GalleryFilter) {
    setFilter(nextFilter);
    setIndex(0);
  }

  function handleTouchStart(event: React.TouchEvent) {
    touchStartX.current = event.touches[0].clientX;
  }

  function handleTouchEnd(event: React.TouchEvent) {
    if (touchStartX.current === null || mode !== "stage") return;
    const delta = event.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 50) move(delta < 0 ? 1 : -1);
  }

  const filterOptions = FILTERS.filter(
    (option) => option.key === "all" || counts[option.key as GalleryAssetType] > 0
  );

  return (
    <AnimatePresence>
      {open && item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[110] flex items-center justify-center"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/95 backdrop-blur-md" />

          <motion.div
            initial={{ opacity: 0, y: 18, scale: 0.985 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.99 }}
            transition={{ type: "spring", damping: 28, stiffness: 280 }}
            onClick={(event) => event.stopPropagation()}
            className="relative flex h-[100dvh] w-full flex-col overflow-hidden bg-[#080808] text-[#F5F1EB] sm:m-4 sm:h-[calc(100dvh-2rem)] sm:w-auto sm:max-w-[1400px] sm:rounded-sm sm:border sm:border-white/10 sm:shadow-2xl"
          >
            <header className="flex shrink-0 items-start justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-6 sm:py-4">
              <div className="min-w-0">
                <p className="mb-0.5 truncate text-[10px] font-bold uppercase tracking-[0.22em] text-[#F4C401] sm:text-[11px]">
                  {item.client || "Production"}
                </p>
                <h2 className="truncate font-heading text-lg font-black uppercase leading-tight tracking-tight sm:text-2xl">
                  {item.title}
                </h2>
              </div>

              <div className="flex shrink-0 items-center gap-1.5">
                <span className="hidden rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-semibold tracking-wider text-white/60 sm:inline-flex">
                  {pad(activeIndex + 1)} / {pad(visibleAssets.length)}
                </span>
                {detailFields.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setDetailsOpen((current) => !current)}
                    aria-label="Toggle project details"
                    className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 text-white/70 transition-colors hover:bg-white/10 hover:text-white sm:hidden"
                  >
                    <Info size={17} />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close gallery"
                  className="flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition-colors hover:bg-white/20"
                >
                  <X size={20} />
                </button>
              </div>
            </header>

            <div className="flex min-h-0 flex-1">
              {mode === "stage" && visibleAssets.length > 0 && (
                <aside className="hide-scrollbar hidden w-20 shrink-0 flex-col gap-2 overflow-y-auto border-r border-white/10 bg-[#0D0D0D] p-2 sm:flex lg:w-28">
                  {visibleAssets.map((asset, position) => (
                    <RailThumb
                      key={`${asset.url}-${asset.index}`}
                      asset={asset}
                      active={position === activeIndex}
                      position={position}
                      onSelect={() => setIndex(position)}
                    />
                  ))}
                </aside>
              )}

              <main className="flex min-w-0 flex-1 flex-col">
                <div
                  className="relative flex min-h-0 flex-1 items-center justify-center overflow-hidden bg-[#111111] p-2 sm:p-5"
                  onTouchStart={handleTouchStart}
                  onTouchEnd={handleTouchEnd}
                >
                  {mode === "stage" ? (
                    activeAsset ? (
                      <div className="h-full w-full">
                        <StageMedia asset={activeAsset} title={item.title} />
                      </div>
                    ) : (
                      <p className="text-sm text-white/50">No media in this gallery.</p>
                    )
                  ) : (
                    <GridGallery
                      assets={visibleAssets}
                      activeIndex={activeIndex}
                      onSelect={(nextIndex) => {
                        setIndex(nextIndex);
                        setMode("stage");
                      }}
                    />
                  )}

                  {mode === "stage" && visibleAssets.length > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() => move(-1)}
                        aria-label="Previous media"
                        className="absolute left-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white/85 backdrop-blur-md transition-colors hover:bg-black/80 sm:left-4 sm:h-11 sm:w-11"
                      >
                        <ChevronLeft size={22} />
                      </button>
                      <button
                        type="button"
                        onClick={() => move(1)}
                        aria-label="Next media"
                        className="absolute right-2 top-1/2 z-10 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-black/55 text-white/85 backdrop-blur-md transition-colors hover:bg-black/80 sm:right-4 sm:h-11 sm:w-11"
                      >
                        <ChevronRight size={22} />
                      </button>
                    </>
                  )}
                </div>

                <div className="shrink-0 border-t border-white/10 bg-[#080808] px-3 py-2.5 sm:px-5 sm:py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-2">
                      {activeAsset && (
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md border border-white/15 text-white/60">
                          <AssetTypeIcon type={activeAsset.type} size={13} />
                        </span>
                      )}
                      <p className="truncate text-xs font-medium text-white/75 sm:text-sm">
                        {activeAsset?.name || "No media selected"}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <span className="mr-1 text-[11px] font-semibold tracking-wider text-white/50 sm:hidden">
                        {pad(activeIndex + 1)}/{pad(visibleAssets.length)}
                      </span>
                      <div className="flex items-center rounded-full border border-white/15 bg-white/5 p-0.5">
                        <button
                          type="button"
                          onClick={() => setMode("stage")}
                          aria-label="Stage view"
                          className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                            mode === "stage" ? "bg-[#F4C401] text-black" : "text-white/60 hover:text-white"
                          }`}
                        >
                          <GalleryHorizontalEnd size={15} />
                        </button>
                        <button
                          type="button"
                          onClick={() => setMode("grid")}
                          aria-label="Grid view"
                          className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors ${
                            mode === "grid" ? "bg-[#F4C401] text-black" : "text-white/60 hover:text-white"
                          }`}
                        >
                          <LayoutGrid size={15} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="hide-scrollbar mt-2 flex gap-2 overflow-x-auto pb-0.5">
                    {filterOptions.map((option) => (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() => handleFilterChange(option.key)}
                        className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold uppercase tracking-wider transition-colors ${
                          filter === option.key
                            ? "border-[#F4C401] bg-[#F4C401] text-black"
                            : "border-white/15 text-white/55 hover:border-white/35 hover:text-white"
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>
              </main>

              {detailFields.length > 0 && (
                <aside className="hide-scrollbar hidden w-64 shrink-0 overflow-y-auto border-l border-white/10 bg-[#0B0B0B] p-5 xl:block">
                  <p className="mb-5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#F4C401]">
                    Project details
                  </p>
                  <div className="flex flex-col gap-4">
                    {detailFields.map((field) => (
                      <div key={field.label}>
                        <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">
                          {field.label}
                        </p>
                        <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/75">
                          {field.value}
                        </p>
                      </div>
                    ))}
                  </div>
                </aside>
              )}
            </div>

            {detailsOpen && detailFields.length > 0 && (
              <div className="absolute inset-x-0 bottom-0 z-20 max-h-[55%] overflow-y-auto border-t border-white/15 bg-[#0B0B0B] p-5 sm:hidden">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#F4C401]">
                    Project details
                  </p>
                  <button
                    type="button"
                    onClick={() => setDetailsOpen(false)}
                    aria-label="Close project details"
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 text-white/70"
                  >
                    <X size={15} />
                  </button>
                </div>
                <div className="flex flex-col gap-4">
                  {detailFields.map((field) => (
                    <div key={field.label}>
                      <p className="mb-1 text-[10px] font-bold uppercase tracking-[0.16em] text-white/35">
                        {field.label}
                      </p>
                      <p className="whitespace-pre-wrap text-sm leading-relaxed text-white/75">
                        {field.value}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
