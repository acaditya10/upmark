"use client";

import { useEffect, useCallback, useRef, useState, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, ChevronLeft, ChevronRight, LayoutGrid, GalleryHorizontalEnd, FileText, ExternalLink, Download } from "lucide-react";
import Image from "next/image";
import { isPdfUrl, isVideoUrl, mediaFileName, pdfViewerSrc } from "@/lib/media";

interface PreviewDialogProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  imageUrl?: string;
  mediaUrl?: string;
  galleryUrls?: string[];
  galleryNames?: string[];
  defaultGalleryMode?: "grid" | "carousel";
  children?: ReactNode;
  stats?: { label: string; value: string }[];
  meta?: { label: string; value: string }[];
  detailFields?: { label: string; value: string }[];
  autoHide?: boolean;
}

export function PreviewDialog({
  open,
  onClose,
  title,
  description,
  imageUrl,
  mediaUrl,
  galleryUrls,
  galleryNames,
  defaultGalleryMode,
  children,
  stats,
  meta,
  detailFields,
  autoHide,
}: PreviewDialogProps) {
  const [detailsVisible, setDetailsVisible] = useState(true);
  const [galleryMode, setGalleryMode] = useState<"grid" | "carousel">(defaultGalleryMode || "grid");
  const [currentIndex, setCurrentIndex] = useState(0);
  const timerRef = useRef<NodeJS.Timeout | undefined>(undefined);
  const hasGallery = galleryUrls && galleryUrls.length > 0;
  const galleryName = (url: string, idx: number) =>
    galleryNames?.[idx]?.trim() || mediaFileName(url);

  // Sequentially preload the gallery urls when dialog opens
  useEffect(() => {
    if (!open || !hasGallery || !galleryUrls || galleryUrls.length === 0) return;

    let isCancelled = false;
    const preload = async () => {
      for (const url of galleryUrls) {
        if (isCancelled) break;
        try {
          if (isVideoUrl(url)) {
            await new Promise((resolve) => {
              const video = document.createElement("video");
              video.preload = "metadata";
              video.src = url;
              video.onloadedmetadata = () => resolve(true);
              video.onerror = () => resolve(false);
            });
          } else if (isPdfUrl(url)) {
            // PDFs are rendered by the browser viewer, nothing to preload.
            continue;
          } else {
            await new Promise((resolve) => {
              const img = new window.Image();
              img.src = url;
              img.onload = () => resolve(true);
              img.onerror = () => resolve(false);
            });
          }
        } catch (e) { }
      }
    };
    preload();
    return () => {
      isCancelled = true;
    };
  }, [open, hasGallery, galleryUrls]);

  // Reset states when opened with new content
  useEffect(() => {
    if (open) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- reset gallery state when reopened
      setGalleryMode(defaultGalleryMode || "grid");
      setCurrentIndex(0);
    }
  }, [open, defaultGalleryMode]);



  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose]
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.removeEventListener("keydown", handleKeyDown);
        document.body.style.overflow = prev;
      };
    }
  }, [open, handleKeyDown]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center sm:p-6"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-auto max-w-[95vw] md:max-w-[90vw] max-h-[95vh] bg-primary-bg rounded-sm border border-primary-text/10 overflow-hidden shadow-2xl flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 w-12 h-12 rounded-full bg-primary-text/20 border border-primary-text/10 flex items-center justify-center text-primary-text/80 hover:text-primary-text hover:bg-primary-text/30 transition-colors"
              aria-label="Close preview"
            >
              <X size={20} />
            </button>

            <div className="overflow-y-auto flex-1">
              {hasGallery ? (
                galleryMode === "carousel" ? (
                  <div className="relative w-full overflow-hidden group flex items-center justify-center bg-secondary-surface">
                    {isPdfUrl(galleryUrls[currentIndex]) ? (
                      <div className="flex w-[calc(100vw-2rem)] max-w-[900px] flex-col bg-white">
                        <div className="flex items-center justify-between gap-3 border-b border-primary-text/10 bg-primary-text/[0.04] px-4 py-3">
                          <div className="flex min-w-0 items-center gap-2.5">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-red-500/10 text-red-500">
                              <FileText size={18} />
                            </span>
                            <div className="min-w-0">
                              <p className="truncate text-sm font-medium text-primary-text">
                                {galleryName(galleryUrls[currentIndex], currentIndex)}
                              </p>
                              <p className="text-[10px] uppercase tracking-wider text-muted-text">PDF Document</p>
                            </div>
                          </div>
                          <div className="flex shrink-0 items-center gap-2">
                            <a
                              href={galleryUrls[currentIndex]}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1.5 rounded-md border border-primary-text/10 px-2.5 py-1.5 text-xs font-medium text-primary-text transition-colors hover:bg-primary-text/5"
                            >
                              <ExternalLink size={14} /> Open
                            </a>
                            <a
                              href={galleryUrls[currentIndex]}
                              download
                              target="_blank"
                              rel="noopener noreferrer"
                              aria-label="Download PDF"
                              className="inline-flex items-center justify-center rounded-md border border-primary-text/10 p-1.5 text-primary-text transition-colors hover:bg-primary-text/5"
                            >
                              <Download size={14} />
                            </a>
                          </div>
                        </div>
                        <iframe
                          src={pdfViewerSrc(galleryUrls[currentIndex])}
                          title={`${title} — ${galleryName(galleryUrls[currentIndex], currentIndex)}`}
                          className="h-[65vh] w-full bg-white"
                        />
                      </div>
                    ) : isVideoUrl(galleryUrls[currentIndex]) ? (
                      <video
                        key={galleryUrls[currentIndex]}
                        src={galleryUrls[currentIndex]}
                        controls
                        autoPlay
                        playsInline
                        className="w-auto h-auto max-w-full max-h-[65vh] object-contain"
                      />
                    ) : (
                      /* eslint-disable-next-line @next/next/no-img-element */
                      <img
                        src={galleryUrls[currentIndex]}
                        alt={`${title} - Gallery Image ${currentIndex + 1}`}
                        className="w-auto h-auto max-w-full max-h-[65vh] object-contain"
                      />
                    )}
                    {galleryUrls.length > 1 && (
                      <>
                        <button
                          onClick={(e) => { e.stopPropagation(); setCurrentIndex((prev) => (prev > 0 ? prev - 1 : galleryUrls.length - 1)); }}
                          className={`absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-primary-text/30 border border-primary-text/10 text-primary-text flex items-center justify-center transition-opacity z-20 hover:bg-primary-text/50 ${isPdfUrl(galleryUrls[currentIndex]) ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                        >
                          <ChevronLeft size={24} />
                        </button>
                        <button
                          onClick={(e) => { e.stopPropagation(); setCurrentIndex((prev) => (prev < galleryUrls.length - 1 ? prev + 1 : 0)); }}
                          className={`absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-primary-text/30 border border-primary-text/10 text-primary-text flex items-center justify-center transition-opacity z-20 hover:bg-primary-text/50 ${isPdfUrl(galleryUrls[currentIndex]) ? "opacity-100" : "opacity-0 group-hover:opacity-100"}`}
                        >
                          <ChevronRight size={24} />
                        </button>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="w-[100vw] sm:w-[800px] max-w-full p-6 sm:p-8 md:p-10 pb-0">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {galleryUrls.map((url, idx) =>
                        isPdfUrl(url) ? (
                          <div key={idx} className="flex flex-col gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setCurrentIndex(idx);
                                setGalleryMode("carousel");
                              }}
                              className="group/pdf relative flex aspect-video flex-col items-center justify-center gap-2 overflow-hidden rounded-sm border border-primary-text/10 bg-primary-text/[0.04] p-4 text-center transition-colors hover:bg-primary-text/[0.08] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent-blue"
                              aria-label={`Open ${galleryName(url, idx)}`}
                            >
                              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-red-500/10 text-red-500 transition-transform duration-300 group-hover/pdf:scale-105">
                                <FileText size={24} />
                              </span>
                              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-primary-text/70">PDF</span>
                              <span className="mt-1 inline-flex items-center gap-1 text-[11px] font-medium text-accent-blue">
                                Open document <ExternalLink size={12} />
                              </span>
                            </button>
                            <p className="truncate px-0.5 text-[11px] text-muted-text" title={galleryName(url, idx)}>
                              {galleryName(url, idx)}
                            </p>
                          </div>
                        ) : (
                          <div key={idx} className="flex flex-col gap-1.5">
                            <div className="relative aspect-video bg-primary-text/10 rounded-sm overflow-hidden border border-primary-text/10">
                              {isVideoUrl(url) ? (
                                <video src={url} controls playsInline className="w-full h-full object-contain bg-black" />
                              ) : (
                                /* eslint-disable-next-line @next/next/no-img-element */
                                <img src={url} alt={`${title} ${idx + 1}`} loading="lazy" className="w-full h-full object-contain bg-black" />
                              )}
                            </div>
                            <p className="truncate px-0.5 text-[11px] text-muted-text" title={galleryName(url, idx)}>
                              {galleryName(url, idx)}
                            </p>
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )
              ) : (imageUrl || mediaUrl) ? (
                <div className="relative w-full overflow-hidden flex items-center justify-center bg-secondary-surface">
                  {mediaUrl ? (
                    <video
                      src={mediaUrl}
                      controls
                      autoPlay
                      playsInline
                      className="w-auto h-auto max-w-full max-h-[65vh] object-contain"
                    />
                  ) : imageUrl ? (
                    /* eslint-disable-next-line @next/next/no-img-element */
                    <img
                      src={imageUrl}
                      alt={title}
                      className="w-auto h-auto max-w-full max-h-[65vh] object-contain"
                    />
                  ) : null}
                </div>
              ) : null}

              <div className="w-full bg-primary-bg p-6 sm:p-8 md:p-10 shrink-0 border-t border-primary-text/10">
                <div className="max-h-[30vh] overflow-y-auto hide-scrollbar">
                  <h2 className="text-2xl sm:text-3xl font-black text-primary-text mb-4 pr-12">
                    {title}
                  </h2>

                  {stats && stats.length > 0 && (
                    <div className="flex flex-wrap gap-6 sm:gap-10 mb-6 pb-6 border-b border-primary-text/10">
                      {stats.map((s) => (
                        <div key={s.label}>
                          <div className="text-2xl sm:text-3xl font-black text-primary-text">
                            {s.value}
                          </div>
                          <div className="text-xs text-muted-text uppercase tracking-wider">
                            {s.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {description && (
                    <p className="text-muted-text font-light text-base sm:text-lg leading-relaxed mb-6 whitespace-pre-wrap">
                      {description}
                    </p>
                  )}

                  {detailFields && detailFields.length > 0 && (
                    <div className="flex flex-wrap gap-3 mb-6">
                      {detailFields.map((f) => (
                        <span
                          key={f.label}
                          className="px-3 py-1.5 bg-primary-text/5 border border-primary-text/10 rounded-full text-xs text-primary-text/70"
                        >
                          <span className="text-accent-blue font-medium">
                            {f.label}:
                          </span>{" "}
                          {f.value}
                        </span>
                      ))}
                    </div>
                  )}

                  {meta && meta.length > 0 && (
                    <div className="flex flex-wrap gap-3">
                      {meta.map((m) => (
                        <span
                          key={m.label}
                          className="px-3 py-1.5 bg-primary-text/5 border border-primary-text/10 rounded-full text-xs text-primary-text/70"
                        >
                          <span className="text-accent-blue font-medium">
                            {m.label}:
                          </span>{" "}
                          {m.value}
                        </span>
                      ))}
                    </div>
                  )}

                  {children}
                </div>
              </div>
            </div>

            {hasGallery && (
              <div className="absolute bottom-6 right-6 z-30 flex items-center bg-primary-text/30 backdrop-blur-md rounded-full border border-primary-text/10 p-1 shadow-xl">
                <button
                  onClick={(e) => { e.stopPropagation(); setGalleryMode("carousel"); }}
                  className={`p-2 rounded-full transition-colors ${galleryMode === "carousel" ? "bg-accent-blue text-white" : "text-primary-text/50 hover:text-primary-text"}`}
                  title="Carousel View"
                >
                  <GalleryHorizontalEnd size={18} />
                </button>
                <button
                  onClick={(e) => { e.stopPropagation(); setGalleryMode("grid"); }}
                  className={`p-2 rounded-full transition-colors ${galleryMode === "grid" ? "bg-accent-blue text-white" : "text-primary-text/50 hover:text-primary-text"}`}
                  title="Grid View"
                >
                  <LayoutGrid size={18} />
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
