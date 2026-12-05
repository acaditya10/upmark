"use client";

import { useState, useEffect, useCallback, useSyncExternalStore } from "react";
import Image from "next/image";
import { motion, AnimatePresence } from "framer-motion";
import { X, Users, ChevronLeft, ChevronRight } from "lucide-react";

interface AboutCardItem {
  name: string;
  specialty: string;
  description: string;
  imageUrl?: string;
  cardOverlayText?: string;
}

interface TeamCarouselProps {
  items: AboutCardItem[];
  accentColor: "blue" | "gold";
  title?: string;
}

const VISIBLE_COUNT = 3;
const MOBILE_VISIBLE_COUNT = 2;
const MOBILE_QUERY = "(max-width: 1023px)";
const AUTO_ADVANCE_MS = 3000;

function subscribeToMobileQuery(onStoreChange: () => void) {
  const mediaQueryList = window.matchMedia(MOBILE_QUERY);
  mediaQueryList.addEventListener("change", onStoreChange);
  return () => mediaQueryList.removeEventListener("change", onStoreChange);
}

function getVisibleCountSnapshot() {
  return window.matchMedia(MOBILE_QUERY).matches ? MOBILE_VISIBLE_COUNT : VISIBLE_COUNT;
}

function getVisibleCountServerSnapshot() {
  return VISIBLE_COUNT;
}

export function TeamCarousel({ items, accentColor, title }: TeamCarouselProps) {
  const [selected, setSelected] = useState<AboutCardItem | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [startIndex, setStartIndex] = useState(0);

  const visibleCount = useSyncExternalStore(
    subscribeToMobileQuery,
    getVisibleCountSnapshot,
    getVisibleCountServerSnapshot
  );

  const maxStart = Math.max(0, items.length - visibleCount);
  const currentStart = Math.min(startIndex, maxStart);
  const showArrows = items.length > visibleCount;
  const visibleItems = items.slice(currentStart, currentStart + visibleCount);

  // On mobile, show two cards first, then reveal the third after 3 seconds.
  useEffect(() => {
    if (visibleCount !== MOBILE_VISIBLE_COUNT) return;
    if (currentStart !== 0) return;
    if (maxStart < 1) return;

    const timer = window.setTimeout(() => setStartIndex(1), AUTO_ADVANCE_MS);
    return () => window.clearTimeout(timer);
  }, [currentStart, maxStart, visibleCount]);

  const openModal = (item: AboutCardItem) => {
    setSelected(item);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
  };

  return (
    <>
      <div className="w-full">
        {title && (
          <h3 className="mb-4 text-sm font-extrabold uppercase tracking-[0.2em] text-white/70 sm:text-base">
            {title}
          </h3>
        )}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-3">
          {visibleItems.map((item, i) => (
            <AboutCard
              key={`${currentStart + i}-${item.name}`}
              item={item}
              onClick={() => openModal(item)}
              accentColor={accentColor}
            />
          ))}
        </div>

        {showArrows && (
          <div className="flex items-center justify-center gap-3 mt-5">
            <button
              type="button"
              onClick={() => setStartIndex(Math.max(0, currentStart - 1))}
              disabled={currentStart === 0}
              aria-label="Previous team members"
              className="w-10 h-10 rounded-full border border-white/20 text-white/70 hover:text-white hover:border-white/50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => setStartIndex(Math.min(maxStart, currentStart + 1))}
              disabled={currentStart >= maxStart}
              aria-label="Next team members"
              className="w-10 h-10 rounded-full border border-white/20 text-white/70 hover:text-white hover:border-white/50 disabled:opacity-30 disabled:cursor-not-allowed transition-colors flex items-center justify-center"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      <AboutDetailModal
        open={modalOpen}
        onClose={closeModal}
        item={selected}
        accentColor={accentColor}
      />
    </>
  );
}

function AboutCard({
  item,
  onClick,
  accentColor,
}: {
  item: AboutCardItem;
  onClick: () => void;
  accentColor: "blue" | "gold";
}) {
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      className="group relative bg-secondary-surface/40 border border-primary-text/5 rounded-sm overflow-hidden cursor-pointer transition-all duration-300 w-full"
    >
      <div className="relative aspect-[3/4] overflow-hidden">
        {item.imageUrl ? (
          <Image
            src={item.imageUrl}
            alt={item.name}
            fill
            className="object-cover group-hover:scale-105 transition-transform duration-500"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-accent-blue/10 to-accent-gold/5">
            <Users size={48} className="text-primary-text/20" />
          </div>
        )}

        {/* Text overlay at bottom — hidden on hover */}
        <div
          className={`absolute bottom-0 left-0 right-0 p-5 z-10 transition-all duration-500 bg-gradient-to-t from-black via-black/70 to-transparent ${
            !isHovered ? "translate-y-0 opacity-100" : "translate-y-4 opacity-0"
          }`}
        >
          <h3 className="text-lg font-bold text-white">{item.name}</h3>
          <p
            className={`text-sm font-semibold ${
              accentColor === "blue" ? "text-blue-400" : "text-amber-400"
            }`}
          >
            {item.specialty}
          </p>
          {item.description && (
            <p className="text-white/70 text-xs mt-2 line-clamp-3">
              {item.description}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function AboutDetailModal({
  open,
  onClose,
  item,
  accentColor,
}: {
  open: boolean;
  onClose: () => void;
  item: AboutCardItem | null;
  accentColor: "blue" | "gold";
}) {
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    },
    [onClose],
  );

  useEffect(() => {
    if (open) {
      document.addEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "hidden";
    }
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, [open, handleKeyDown]);

  return (
    <AnimatePresence>
      {open && item && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6"
          onClick={onClose}
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 10 }}
            transition={{ type: "spring", damping: 25, stiffness: 300 }}
            className="relative w-full max-w-4xl max-h-[90vh] bg-primary-bg rounded-2xl sm:rounded-3xl border border-primary-text/10 overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              onClick={onClose}
              className="absolute top-4 right-4 z-20 w-12 h-12 rounded-full bg-primary-text/20 border border-primary-text/10 flex items-center justify-center text-primary-text/80 hover:text-primary-text hover:bg-primary-text/30 transition-colors"
              aria-label="Close"
            >
              <X size={20} />
            </button>

            <div className="flex flex-col md:flex-row max-h-[90vh]">
              {/* Image side */}
              <div className="md:w-1/2 w-full relative min-h-[280px] md:min-h-[500px]">
                {item.imageUrl ? (
                  <Image
                    src={item.imageUrl}
                    alt={item.name}
                    fill
                    className="object-cover"
                    sizes="(max-width: 768px) 100vw, 50vw"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-accent-blue/10 to-accent-gold/5">
                    <Users size={64} className="text-primary-text/20" />
                  </div>
                )}
              </div>

              {/* Content side */}
              <div className="md:w-1/2 w-full p-6 sm:p-8 md:p-10 overflow-y-auto">
                <h2 className="text-2xl sm:text-3xl font-black text-primary-text mb-2">
                  {item.name}
                </h2>
                <p
                  className={`text-lg font-semibold mb-6 ${
                    accentColor === "blue"
                      ? "text-accent-blue"
                      : "text-accent-gold"
                  }`}
                >
                  {item.specialty}
                </p>
                <div className="flex flex-col gap-4 text-muted-text font-light text-base sm:text-lg [&>p]:mb-4 last:[&>p]:mb-0">
                  {item.description.split(/\n\n|<br\s*\/?>/i).filter(Boolean).map((paragraph, i) => (
                    <p key={i}>{paragraph.replace(/<[^>]*>/g, "")}</p>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
