"use client";

import { useEffect, useCallback, type ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X } from "lucide-react";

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
  children,
  stats,
  meta,
  detailFields,
}: PreviewDialogProps) {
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
            className="relative flex max-h-[95vh] w-auto max-w-[95vw] flex-col overflow-hidden rounded-sm border border-primary-text/10 bg-primary-bg shadow-2xl md:max-w-[90vw]"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 flex h-12 w-12 items-center justify-center rounded-full border border-primary-text/10 bg-primary-text/20 text-primary-text/80 transition-colors hover:bg-primary-text/30 hover:text-primary-text"
              aria-label="Close preview"
            >
              <X size={20} />
            </button>

            <div className="overflow-y-auto flex-1">
              {(imageUrl || mediaUrl) ? (
                <div className="relative flex w-full items-center justify-center overflow-hidden bg-secondary-surface">
                  {mediaUrl ? (
                    <video
                      src={mediaUrl}
                      controls
                      autoPlay
                      playsInline
                      className="h-auto max-h-[65vh] w-auto max-w-full object-contain"
                    />
                  ) : imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={imageUrl}
                      alt={title}
                      className="h-auto max-h-[65vh] w-auto max-w-full object-contain"
                    />
                  ) : null}
                </div>
              ) : null}

              <div className="w-full shrink-0 border-t border-primary-text/10 bg-primary-bg p-6 sm:p-8 md:p-10">
                <div className="hide-scrollbar max-h-[30vh] overflow-y-auto">
                  <h2 className="mb-4 pr-12 text-2xl font-black text-primary-text sm:text-3xl">
                    {title}
                  </h2>

                  {stats && stats.length > 0 && (
                    <div className="mb-6 flex flex-wrap gap-6 border-b border-primary-text/10 pb-6 sm:gap-10">
                      {stats.map((s) => (
                        <div key={s.label}>
                          <div className="text-2xl font-black text-primary-text sm:text-3xl">
                            {s.value}
                          </div>
                          <div className="text-xs uppercase tracking-wider text-muted-text">
                            {s.label}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {description && (
                    <p className="mb-6 whitespace-pre-wrap text-base font-light leading-relaxed text-muted-text sm:text-lg">
                      {description}
                    </p>
                  )}

                  {detailFields && detailFields.length > 0 && (
                    <div className="mb-6 flex flex-wrap gap-3">
                      {detailFields.map((f) => (
                        <span
                          key={f.label}
                          className="rounded-full border border-primary-text/10 bg-primary-text/5 px-3 py-1.5 text-xs text-primary-text/70"
                        >
                          <span className="font-medium text-accent-blue">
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
                          className="rounded-full border border-primary-text/10 bg-primary-text/5 px-3 py-1.5 text-xs text-primary-text/70"
                        >
                          <span className="font-medium text-accent-blue">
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
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
