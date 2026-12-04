"use client";

import { useForm } from "react-hook-form";
import { R2UploadWidget } from "./R2UploadWidget";
import { ChevronLeft, ChevronRight, FileText, Loader2 } from "lucide-react";
import type { WorkItem, WorkItemCategory } from "@/types";
import { isPdfUrl, isVideoUrl, mediaFileName } from "@/lib/media";

const CATEGORIES: WorkItemCategory[] = [
  "Portfolio",
  "Production",
  "Client Testimonials",
];

const GRADIENT_OPTIONS = [
  { label: "Purple / Indigo", value: "from-purple-900/30 to-indigo-900/10" },
  { label: "Blue / Slate", value: "from-blue-900/30 to-slate-900/10" },
  { label: "Amber / Orange", value: "from-amber-900/30 to-orange-900/10" },
  { label: "Emerald / Teal", value: "from-emerald-900/30 to-teal-900/10" },
  { label: "Rose / Red", value: "from-rose-900/30 to-red-900/10" },
  { label: "Cyan / Blue", value: "from-cyan-900/30 to-blue-900/10" },
];

interface WorkItemFormData {
  title: string;
  client: string;
  description: string;
  category: WorkItemCategory;
  tag: string;
  stat1: string;
  stat1label: string;
  stat2: string;
  stat2label: string;
  gradient: string;
  imageUrl: string;
  mediaUrl: string;
  galleryUrls: string[];
  galleryNames: string[];
  productionCardPreviewUrls: string[];
  defaultGalleryMode: "grid" | "carousel";
  duration: string;
  details: string;
  metrics: { value: string }[];
  published: boolean;
}

interface WorkItemFormProps {
  initialData?: WorkItem;
  onSubmit: (data: Omit<WorkItem, "id" | "createdAt" | "updatedAt">) => Promise<void>;
  onCancel: () => void;
}

export function WorkItemForm({
  initialData,
  onSubmit,
  onCancel,
}: WorkItemFormProps) {
  const {
    register,
    handleSubmit,
    setValue,
    getValues,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<WorkItemFormData>({
    defaultValues: {
      title: initialData?.title || "",
      client: initialData?.client || "",
      description: initialData?.description || "",
      category: initialData?.category === "Studies" ? "Portfolio"
               : initialData?.category === "Success Stories" ? "Client Testimonials"
               : initialData?.category === "Stills & Motions" ? "Production"
               : initialData?.category || "Portfolio",
      tag: initialData?.tag || "",
      stat1: initialData?.stat1 || "",
      stat1label: initialData?.stat1label || "",
      stat2: initialData?.stat2 || "",
      stat2label: initialData?.stat2label || "",
      gradient: initialData?.gradient || GRADIENT_OPTIONS[0].value,
      imageUrl: initialData?.imageUrl || "",
      mediaUrl: initialData?.mediaUrl || "",
      galleryUrls: initialData?.galleryUrls || [],
      galleryNames: initialData?.galleryNames || [],
      productionCardPreviewUrls: initialData?.productionCardPreviewUrls || [],
      defaultGalleryMode: initialData?.defaultGalleryMode || "carousel",
      duration: initialData?.duration || "",
      details: initialData?.details || "",
      metrics: initialData?.metrics?.map((v) => ({ value: v })) || [{ value: "" }],
      published: initialData?.published ?? false,
    },
  });

  const imageUrl = watch("imageUrl");
  const mediaUrl = watch("mediaUrl");
  const galleryUrls = watch("galleryUrls") || [];
  const galleryNames = watch("galleryNames") || [];
  const productionCardPreviewUrls = watch("productionCardPreviewUrls") || [];
  const category = watch("category");

  /** Ensures the names array always lines up with the URLs array. */
  const resolvedGalleryNames = galleryUrls.map(
    (url, idx) => galleryNames[idx] || mediaFileName(url)
  );
  /** Same, but keeps empty strings editable while the user is typing. */
  const editableGalleryNames = galleryUrls.map(
    (url, idx) => galleryNames[idx] ?? mediaFileName(url)
  );

  /** Move a gallery item earlier/later, keeping its editable name attached. */
  function moveGalleryItem(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= galleryUrls.length) return;

    const nextUrls = [...galleryUrls];
    const nextNames = [...editableGalleryNames];
    const [url] = nextUrls.splice(index, 1);
    const [name] = nextNames.splice(index, 1);
    nextUrls.splice(target, 0, url);
    nextNames.splice(target, 0, name);

    setValue("galleryUrls", nextUrls);
    setValue("galleryNames", nextNames);
  }

  async function handleFormSubmit(data: WorkItemFormData) {
    await onSubmit({
      title: data.title,
      client: data.client,
      description: data.description,
      category: data.category,
      tag: data.tag,
      stat1: data.stat1,
      stat1label: data.stat1label,
      stat2: data.stat2,
      stat2label: data.stat2label,
      gradient: data.gradient,
      imageUrl: data.imageUrl,
      mediaUrl: data.mediaUrl,
      galleryUrls: data.galleryUrls,
      galleryNames: data.galleryUrls.map(
        (url, idx) => data.galleryNames[idx]?.trim() || mediaFileName(url)
      ),
      productionCardPreviewUrls: data.galleryUrls.filter((url) =>
        (data.productionCardPreviewUrls || []).includes(url)
      ),
      defaultGalleryMode: data.defaultGalleryMode,
      duration: data.duration,
      details: data.details,
      metrics: data.metrics.map((m) => m.value).filter(Boolean),
      published: data.published,
    });
  }

  const inputClass =
    "w-full bg-primary-bg border border-primary-text/10 rounded-lg px-4 py-3 text-primary-text placeholder-primary-text/30 focus:outline-none focus:border-accent-blue transition-colors text-sm";

  return (
    <form
      onSubmit={handleSubmit(handleFormSubmit)}
      className="flex flex-col gap-6 bg-secondary-surface p-6 lg:p-8 rounded-xl border border-primary-text/5"
    >
      <h2 className="text-xl font-bold text-primary-text">
        {initialData?.id ? "Edit Work Item" : "New Work Item"}
      </h2>

      {/* Title & Client */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-primary-text">Title *</label>
          <input
            {...register("title", { required: "Title is required" })}
            placeholder="Ingri — SS26 Campaign"
            className={inputClass}
          />
          {errors.title && (
            <p className="text-xs text-red-400">{errors.title.message}</p>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-primary-text">Client *</label>
          <input
            {...register("client", { required: "Client is required" })}
            placeholder="Ingri"
            className={inputClass}
          />
          {errors.client && (
            <p className="text-xs text-red-400">{errors.client.message}</p>
          )}
        </div>
      </div>

      {/* Category & Tag */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-primary-text">Category *</label>
          <select
            {...register("category", { required: "Category is required" })}
            className={`${inputClass} appearance-none`}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-primary-text">Tag / Industry</label>
          <input
            {...register("tag")}
            placeholder="e.g. Fashion & Lifestyle"
            className={inputClass}
          />
        </div>
      </div>

      {/* Published toggle */}
      <div className="flex items-center gap-3">
        <label className="relative inline-flex items-center cursor-pointer">
          <input type="checkbox" {...register("published")} className="sr-only peer" />
          <div className="w-9 h-5 bg-primary-text/10 rounded-full peer peer-checked:bg-accent-blue peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
        </label>
        <span className="text-sm text-primary-text">Published</span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-primary-text">Stat 1 Value</label>
          <input {...register("stat1")} placeholder="e.g. +210%" className={inputClass} />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-primary-text">Stat 1 Label</label>
          <input {...register("stat1label")} placeholder="e.g. Revenue Growth" className={inputClass} />
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-primary-text">Stat 2 Value</label>
          <input {...register("stat2")} placeholder="e.g. +380%" className={inputClass} />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-primary-text">Stat 2 Label</label>
          <input {...register("stat2label")} placeholder="e.g. Social Engagement" className={inputClass} />
        </div>
      </div>

      {/* Gradient & Production fields */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-primary-text">Card Gradient</label>
          <select {...register("gradient")} className={`${inputClass} appearance-none`}>
            {GRADIENT_OPTIONS.map((g) => (
              <option key={g.value} value={g.value}>{g.label}</option>
            ))}
          </select>
        </div>
        {category === "Production" && (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-primary-text">Default Gallery Mode</label>
            <select {...register("defaultGalleryMode")} className={`${inputClass} appearance-none`}>
              <option value="carousel">Carousel</option>
              <option value="grid">Grid</option>
            </select>
          </div>
        )}
      </div>

      {category === "Production" && (
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-primary-text">Duration (for Motion)</label>
          <input {...register("duration")} placeholder="e.g. 0:30" className={inputClass} />
        </div>
      )}

      {category === "Production" && (
        <div className="flex flex-col gap-2">
          <label className="text-sm font-medium text-primary-text">Overlay Details</label>
          <textarea
            {...register("details")}
            rows={3}
            placeholder="Custom details shown in the preview overlay..."
            className={`${inputClass} resize-none`}
          />
        </div>
      )}

      {/* Description */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-primary-text">Description *</label>
        <textarea
          {...register("description", { required: "Description is required" })}
          rows={3}
          placeholder="Brief summary..."
          className={`${inputClass} resize-none`}
        />
        {errors.description && (
          <p className="text-xs text-red-400">{errors.description.message}</p>
        )}
      </div>

      {/* Metrics */}
      <div className="flex flex-col gap-2">
        <label className="text-sm font-medium text-primary-text">Metrics (comma-separated)</label>
        <input
          defaultValue={initialData?.metrics?.join(", ") || ""}
          onChange={(e) => setValue("metrics", e.target.value.split(",").map((s) => ({ value: s.trim() })).filter((m) => m.value))}
          placeholder="+210% Revenue Growth, +380% Social Engagement"
          className={inputClass}
        />
      </div>

      {/* Media Uploads */}
      <R2UploadWidget
        onUpload={(url) => setValue("imageUrl", url)}
        currentUrl={imageUrl}
        label="Card Image / Thumbnail *"
      />
      <input type="hidden" {...register("imageUrl", { required: "Thumbnail is required" })} />

      {category !== "Production" && (
        <>
          <R2UploadWidget
            onUpload={(url) => setValue("mediaUrl", url)}
            currentUrl={mediaUrl}
            label="Media Upload (Video)"
          />
          <input type="hidden" {...register("mediaUrl")} />
        </>
      )}

      {category === "Production" && (
        <div className="flex flex-col gap-4 pt-4 border-t border-primary-text/5">
          <div className="flex flex-col gap-1">
            <label className="text-sm font-medium text-primary-text">Project Gallery</label>
            <p className="text-xs text-muted-text">
              Upload images, videos, or PDF documents. Each file shows its own upload status, and you can edit display names below.
            </p>
          </div>

          <R2UploadWidget
            onUpload={(url, file) => {
              // Read latest values so multi-file uploads don't overwrite each other.
              const currentUrls = getValues("galleryUrls") || [];
              const currentNames = getValues("galleryNames") || [];
              const alignedNames = currentUrls.map(
                (u, idx) => currentNames[idx] ?? mediaFileName(u)
              );
              setValue("galleryUrls", [...currentUrls, url]);
              setValue("galleryNames", [
                ...alignedNames,
                file?.name || mediaFileName(url),
              ]);
            }}
            label="Add gallery files"
            multiple={true}
            accept="image/*,video/*,application/pdf"
            hint="Images, videos or PDFs · up to 50 MB each · multiple files supported"
          />

          {galleryUrls.length > 0 && (
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="text-xs font-medium text-primary-text">Gallery items</p>
                  <p className="text-[11px] text-muted-text">
                    Reorder items and mark which ones appear on the production card. Selected items slideshow every 3 seconds.
                  </p>
                </div>
                <p className="shrink-0 text-[11px] text-muted-text">{galleryUrls.length} file{galleryUrls.length === 1 ? "" : "s"}</p>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {galleryUrls.map((url, i) => (
                  <div key={`${url}-${i}`} className="flex flex-col gap-2">
                    <div className="relative group rounded-lg overflow-hidden border border-primary-text/10 bg-primary-bg aspect-video">
                      {isPdfUrl(url) ? (
                        <div className="flex h-full w-full flex-col items-center justify-center gap-1.5 px-2 text-center">
                          <FileText size={22} className="text-red-500" />
                          <span className="text-[10px] font-bold uppercase tracking-widest text-primary-text/70">PDF</span>
                          <span className="w-full truncate text-[9px] text-muted-text">{resolvedGalleryNames[i]}</span>
                        </div>
                      ) : isVideoUrl(url) ? (
                        <video src={url} className="w-full h-full object-cover" />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={url} alt="" className="w-full h-full object-cover" />
                      )}
                      <label
                        className="absolute top-1 left-1 z-10 inline-flex items-center gap-1 rounded bg-black/70 px-1.5 py-1 text-[9px] font-bold uppercase tracking-wider text-white"
                        title="Use in production card preview"
                      >
                        <input
                          type="checkbox"
                          checked={productionCardPreviewUrls.includes(url)}
                          onChange={(event) => {
                            const checked = event.target.checked;
                            setValue(
                              "productionCardPreviewUrls",
                              checked
                                ? Array.from(new Set([...productionCardPreviewUrls, url]))
                                : productionCardPreviewUrls.filter((value) => value !== url)
                            );
                          }}
                          className="h-3 w-3 accent-[#F4C401]"
                          aria-label={`Use ${resolvedGalleryNames[i]} in production card preview`}
                        />
                        <span>Preview</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const nextUrls = galleryUrls.filter((_, idx) => idx !== i);
                          setValue("galleryUrls", nextUrls);
                          setValue("galleryNames", editableGalleryNames.filter((_, idx) => idx !== i));
                          setValue(
                            "productionCardPreviewUrls",
                            productionCardPreviewUrls.filter((value) => nextUrls.includes(value))
                          );
                        }}
                        className="absolute top-1 right-1 p-1 bg-red-500/80 hover:bg-red-500 text-white rounded opacity-0 group-hover:opacity-100 transition-opacity"
                        title="Remove from gallery"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
                      </button>
                    </div>
                    <div className="flex items-center justify-between gap-1">
                      <button
                        type="button"
                        onClick={() => moveGalleryItem(i, -1)}
                        disabled={i === 0}
                        aria-label={`Move ${resolvedGalleryNames[i]} earlier`}
                        title="Move earlier"
                        className="inline-flex h-7 flex-1 items-center justify-center rounded-md border border-primary-text/10 text-primary-text/70 transition-colors hover:bg-primary-text/5 hover:text-primary-text disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ChevronLeft size={13} />
                      </button>
                      <span className="shrink-0 px-1 text-[10px] font-semibold tracking-wider text-muted-text">
                        {i + 1} / {galleryUrls.length}
                      </span>
                      <button
                        type="button"
                        onClick={() => moveGalleryItem(i, 1)}
                        disabled={i === galleryUrls.length - 1}
                        aria-label={`Move ${resolvedGalleryNames[i]} later`}
                        title="Move later"
                        className="inline-flex h-7 flex-1 items-center justify-center rounded-md border border-primary-text/10 text-primary-text/70 transition-colors hover:bg-primary-text/5 hover:text-primary-text disabled:cursor-not-allowed disabled:opacity-35"
                      >
                        <ChevronRight size={13} />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={editableGalleryNames[i]}
                      onChange={(e) => {
                        const next = [...editableGalleryNames];
                        next[i] = e.target.value;
                        setValue("galleryNames", next);
                      }}
                      placeholder="File name"
                      aria-label={`Display name for ${resolvedGalleryNames[i]}`}
                      className="w-full rounded-md border border-primary-text/10 bg-primary-bg px-2 py-1.5 text-[11px] text-primary-text placeholder-primary-text/30 focus:border-accent-blue focus:outline-none"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-4 border-t border-primary-text/5">
        <button
          type="button"
          onClick={onCancel}
          className="px-5 py-2.5 text-sm font-medium text-muted-text hover:text-primary-text bg-primary-text/5 hover:bg-primary-text/10 rounded-lg transition-all"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-5 py-2.5 text-sm font-medium text-white bg-accent-blue hover:bg-accent-blue/90 rounded-lg transition-all flex items-center gap-2 disabled:opacity-60"
        >
          {isSubmitting && <Loader2 size={16} className="animate-spin" />}
          {initialData?.id ? "Update" : "Create"}
        </button>
      </div>
    </form>
  );
}