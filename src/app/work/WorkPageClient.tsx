"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { ArrowUpRight } from "lucide-react";
import { HorizontalCarousel } from "@/components/ui/HorizontalCarousel";
import { PreviewDialog } from "@/components/ui/PreviewDialog";
import { ProductionGalleryDialog } from "@/components/ui/ProductionGalleryDialog";
import { TestimonialsCarousel } from "@/components/sections/TestimonialsCarousel";
import { ScrollReveal } from "@/components/ui/ScrollReveal";
import { SwiperSlide } from "swiper/react";
import type { WorkItem, WorkSection, Testimonial, PageVisibility, SiteSettings } from "@/types";
import { isPdfUrl, isVideoUrl } from "@/lib/media";
import { getGalleryAssets, getGalleryAssetCounts } from "@/lib/gallery";

const GRADIENT_HOVER_MAP: Record<string, string> = {
  "from-purple-900/30 to-indigo-900/10": "from-purple-900 via-purple-700/70 to-transparent",
  "from-blue-900/30 to-slate-900/10": "from-blue-900 via-blue-700/70 to-transparent",
  "from-amber-900/30 to-orange-900/10": "from-amber-900 via-amber-700/70 to-transparent",
  "from-emerald-900/30 to-teal-900/10": "from-emerald-900 via-emerald-700/70 to-transparent",
  "from-rose-900/30 to-red-900/10": "from-rose-900 via-rose-700/70 to-transparent",
  "from-cyan-900/30 to-blue-900/10": "from-cyan-900 via-cyan-700/70 to-transparent",
};
const DEFAULT_HOVER_GRADIENT = "from-black via-black/70 to-transparent";

const DEFAULT_PORTFOLIO_SECTION: WorkSection = {
  label: "PORTFOLIO",
  title: "Strategies that deliver.",
  subtitle: "Deep-dive case studies demonstrating measurable growth across industries.",
};

const DEFAULT_PRODUCTION_SECTION: WorkSection = {
  label: "PRODUCTION",
  title: "Production showcase.",
  subtitle: "Cinematic quality stills and motion content produced entirely in-house.",
  autoplayVideos: true,
  detailFields: ["title", "client", "description"],
};

interface WorkPageClientProps {
  settings: SiteSettings | null;
  workItems: WorkItem[];
  testimonials: Testimonial[];
}

export function WorkPageClient({ settings, workItems, testimonials }: WorkPageClientProps) {
  const searchParams = useSearchParams();
  const [csPreviewOpen, setCsPreviewOpen] = useState(false);
  const [selectedCs, setSelectedCs] = useState<WorkItem | null>(null);
  const [pfPreviewOpen, setPfPreviewOpen] = useState(false);
  const [selectedPf, setSelectedPf] = useState<WorkItem | null>(null);

  // Derive data from server-fetched props
  const published = workItems.filter(w => w.published);
  const caseStudies = published
    .filter(w => ["Studies", "Portfolio", "Success Stories", "Client Testimonials"].includes(w.category))
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
  const portfolioItems = published
    .filter(w => ["Stills & Motions", "Production"].includes(w.category))
    .sort((a, b) => (a.order ?? 999) - (b.order ?? 999));

  const portfolioSection = settings?.portfolioSection ?? DEFAULT_PORTFOLIO_SECTION;
  const productionSection = settings?.productionSection ?? DEFAULT_PRODUCTION_SECTION;
  const testimonialsSection = settings?.testimonialsSection;
  const visibility = settings?.visibility ?? {};

  // Auto-open preview dialog when navigated from homepage with ?item= param
  useEffect(() => {
    const itemId = searchParams.get("item");
    if (!itemId) return;

    const decoded = decodeURIComponent(itemId);

    const foundCs = caseStudies.find(
      (cs) => cs.id === itemId || cs.title === itemId || cs.title === decoded
    );
    if (foundCs) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- deep-link dialog open is a legitimate pattern
      setSelectedCs(foundCs);
      setCsPreviewOpen(true);
      return;
    }
    const foundPf = portfolioItems.find(
      (pf) => pf.id === itemId || pf.title === itemId || pf.title === decoded
    );
    if (foundPf) {
      setSelectedPf(foundPf);
      setPfPreviewOpen(true);
    }
  }, [searchParams, caseStudies, portfolioItems]);

  // Sequentially preload the first portfolio item's gallery
  useEffect(() => {
    if (portfolioItems && portfolioItems.length > 0) {
      const firstItemUrls = portfolioItems[0].galleryUrls;
      if (firstItemUrls && firstItemUrls.length > 0) {
        let isCancelled = false;
        const preload = async () => {
          for (const url of firstItemUrls) {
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
                // PDFs are loaded on demand by the browser viewer.
                continue;
              } else {
                await new Promise((resolve) => {
                  const img = new window.Image();
                  img.src = url;
                  img.onload = () => resolve(true);
                  img.onerror = () => resolve(false);
                });
              }
            } catch {}
          }
        };
        preload();
        return () => {
          isCancelled = true;
        };
      }
    }
  }, [portfolioItems]);

  const show = (key: keyof PageVisibility) => visibility[key] ?? true;
  const pageVisible = show("work");
  const headerVisible = show("workHeader");
  const portfolioVisible = show("workPortfolio") && caseStudies.length > 0;
  const productionVisible = show("workProduction") && portfolioItems.length > 0;
  const testimonialsVisible = show("workTestimonials");

  if (!pageVisible) return null;

  return (
    <div className="pt-16 sm:pt-20">
      {/* Page Header */}
      {headerVisible && (
      <section className="container mx-auto px-4 sm:px-6 relative z-10 mb-10 sm:mb-12">
        <ScrollReveal className="text-center flex flex-col items-center">
           <span className="text-secondary-surface-dark font-extrabold tracking-[0.2em] uppercase text-xl mb-3">
              OUR WORK
           </span>
           <h1 className="text-3xl sm:text-4xl md:text-6xl font-extrabold font-heading text-primary-text tracking-tight leading-tight mb-4 sm:mb-6 uppercase">
              Results that speak <span className="text-accent-gold">for themselves.</span>
           </h1>
          <p className="text-muted-text text-base sm:text-xl max-w-2xl font-light">
             Real campaigns, real results. Each project below represents a complete marketing system built, launched and optimised by Upmark.
          </p>
        </ScrollReveal>
      </section>
      )}

      {/* ─── Portfolio Section ─────────────────────────── */}
      {portfolioVisible && caseStudies.length > 0 && (
      <section className="bg-black relative z-10 content-visibility-auto py-10 sm:py-16">
        <div className="container mx-auto px-4 sm:px-6">
        <HorizontalCarousel
          label={portfolioSection.label}
          title={portfolioSection.title}
          subtitle={portfolioSection.subtitle}
          lightText
        >
          {caseStudies.map((cs) => (
            <SwiperSlide key={cs.id || cs.title}>
              <div
                onClick={() => { setSelectedCs(cs); setCsPreviewOpen(true); }}
                className="cursor-pointer group"
              >
              <div className="relative rounded-sm overflow-hidden bg-white border border-primary-text/10 hover:border-accent-blue/30 transition-[border-color,box-shadow] duration-200 aspect-square w-full flex">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cs.imageUrl || "/images/placeholder.png"}
                  alt={`${cs.title} — ${cs.tag} case study by Upmark`}
                  className="h-full w-full object-contain group-hover:scale-[1.03] transition-transform duration-500"
                />

                <div className={`absolute inset-0 bg-gradient-to-t z-20 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500 ${GRADIENT_HOVER_MAP[cs.gradient || ""] || DEFAULT_HOVER_GRADIENT}`}></div>

                <div className="absolute top-3 left-3 z-30 opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                   <div className="px-3 py-1 bg-black/60 rounded-full text-[10px] text-white uppercase tracking-widest font-semibold border border-white/10">
                     {cs.tag || cs.category}
                   </div>
                </div>

                {/* Content Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-3 sm:p-5 z-30 translate-y-4 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-500">
                  <h3 className="text-base sm:text-2xl font-bold text-white leading-tight">{cs.title}</h3>
                  {cs.client && (
                    <div className="text-[10px] sm:text-sm font-semibold text-blue-400 pb-2 sm:pb-3 border-b border-white/10 uppercase tracking-wider mt-1">{cs.client}</div>
                  )}
                  <p className="text-white/80 font-light text-[10px] sm:text-sm line-clamp-2 mt-1 sm:mt-2 whitespace-pre-wrap">{cs.description}</p>
                  <div className="inline-flex items-center gap-1 sm:gap-2 text-blue-400 font-semibold text-[10px] sm:text-sm group-hover:gap-2 sm:group-hover:gap-3 transition-[gap] mt-2 sm:mt-3">
                    View Details <ArrowUpRight size={14} className="sm:w-4 sm:h-4" />
                  </div>
                </div>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </HorizontalCarousel>
        </div>
      </section>
      )}

      {/* ─── Production Section ────────────────────────────── */}
      {productionVisible && portfolioItems.length > 0 && (
      <section className="bg-accent-gold relative z-10 content-visibility-auto">
        <div className="container mx-auto px-4 sm:px-6 py-10 sm:py-16">
        <HorizontalCarousel
          label={productionSection.label}
          title={productionSection.title}
          subtitle={productionSection.subtitle}
          slidesPerView={1.08}
          spaceBetween={14}
          breakpoints={{
            640: { slidesPerView: 1.6, spaceBetween: 18 },
            1024: { slidesPerView: 2.35, spaceBetween: 24 },
            1280: { slidesPerView: 3, spaceBetween: 24 },
          }}
        >
          {portfolioItems.map((item) => {
            const assets = getGalleryAssets(item);
            const counts = getGalleryAssetCounts(assets);
            const cover = assets[0];
            const typeSummary = [
              counts.image > 0 ? "Stills" : null,
              counts.video > 0 ? "Motion" : null,
              counts.pdf > 0 ? "Docs" : null,
            ]
              .filter(Boolean)
              .join(" · ");

            return (
              <SwiperSlide key={item.id || item.title}>
                <button
                  type="button"
                  onClick={() => { setSelectedPf(item); setPfPreviewOpen(true); }}
                  aria-label={`Open ${item.title} gallery`}
                  className="group block w-full cursor-pointer text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-text focus-visible:ring-offset-2 focus-visible:ring-offset-accent-gold"
                >
                  <div className="overflow-hidden rounded-sm border border-black/15 bg-[#0A0A0A] shadow-[0_18px_50px_rgba(10,10,10,0.18)] transition-transform duration-500 group-hover:-translate-y-1">
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#111111] sm:aspect-[4/3]">
                      {cover?.type === "video" ? (
                        <video
                          src={`${cover.url}#t=0.1`}
                          preload="metadata"
                          muted
                          playsInline
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      ) : cover?.type === "pdf" ? (
                        <div className="flex h-full w-full flex-col justify-between bg-[#F5F1EB] p-5 text-[#0A0A0A] sm:p-7">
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
                              {cover.name}
                            </p>
                            <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.24em] text-black/40">
                              Project document
                            </p>
                          </div>
                        </div>
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={cover?.url || item.imageUrl || "/images/placeholder.png"}
                          alt={`${item.title} — production by Upmark`}
                          className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.03]"
                        />
                      )}

                      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black via-black/35 to-transparent" />
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/45 to-transparent" />

                      <div className="absolute left-4 top-4 flex flex-wrap gap-2 sm:left-5 sm:top-5">
                        <span className="rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/90 backdrop-blur-md">
                          {counts.total} {counts.total === 1 ? "asset" : "assets"}
                        </span>
                        {counts.video > 0 && (
                          <span className="rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/80 backdrop-blur-md">
                            Motion
                          </span>
                        )}
                        {counts.pdf > 0 && (
                          <span className="rounded-full border border-white/15 bg-black/45 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.18em] text-white/80 backdrop-blur-md">
                            Docs
                          </span>
                        )}
                      </div>

                      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                        <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-[#F4C401] sm:text-[11px]">
                          {item.client || "Production"}
                        </p>
                        <h3 className="mt-2 text-xl font-black uppercase leading-[0.95] tracking-tight text-[#F5F1EB] sm:text-3xl">
                          {item.title}
                        </h3>
                        <div className="mt-4 flex items-center justify-between gap-4 border-t border-white/15 pt-3">
                          <p className="truncate text-[11px] font-medium tracking-wide text-white/65 sm:text-xs">
                            {typeSummary || "Gallery"}{item.duration ? ` · ${item.duration}` : ""}
                          </p>
                          <span className="inline-flex shrink-0 items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white transition-[gap] duration-300 group-hover:gap-3 sm:text-xs">
                            Open gallery
                            <ArrowUpRight size={15} />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </button>
              </SwiperSlide>
            );
          })}
        </HorizontalCarousel>
        </div>
      </section>
      )}

      {/* ─── Testimonials Section ─────────────────────────── */}
      {testimonialsVisible && (
      <div id="testimonials" className="scroll-mt-32 bg-black py-10 sm:py-16 -mx-4 sm:-mx-6 px-4 sm:px-6 overflow-hidden">
        <TestimonialsCarousel testimonials={testimonials} maxItems={testimonials.length || 3} section={testimonialsSection} lightText noSectionPadding />
      </div>
      )}

      {/* ─── Case Study Preview Dialog ───────────────────── */}
      {selectedCs && (
        <PreviewDialog
          open={csPreviewOpen}
          onClose={() => setCsPreviewOpen(false)}
          title={selectedCs.title}
          description={selectedCs.description}
          imageUrl={selectedCs.imageUrl}
          meta={[
            { label: "Client", value: selectedCs.client || "—" },
            { label: "Industry", value: selectedCs.tag || "" }
          ]}
        />
      )}

      {/* ─── Production Gallery Dialog ───────────────────── */}
      {selectedPf && (
        <ProductionGalleryDialog
          open={pfPreviewOpen}
          item={selectedPf}
          onClose={() => setPfPreviewOpen(false)}
          detailFields={(productionSection.detailFields || [])
            .filter((field) => {
              const val = selectedPf[field as keyof WorkItem];
              return val !== undefined && val !== "";
            })
            .map((field) => {
              const labels: Record<string, string> = {
                title: "Title",
                client: "Client",
                description: "Description",
                tag: "Industry",
                duration: "Duration",
                details: "Details",
              };
              return { label: labels[field] || field, value: String(selectedPf[field as keyof WorkItem] ?? "") };
            })}
        />
      )}
    </div>
  );
}
