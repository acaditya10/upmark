import { StoryLayoutProps } from "./types";

export function StorySection({
  eyebrow,
  subtitle,
  descriptionHtml,
  imageUrl,
}: StoryLayoutProps) {
  return (
    <div className="w-full relative">
      {/* Decorative large background text */}
      <div className="absolute top-0 right-0 -z-10 opacity-[0.02] text-[15rem] leading-none font-black uppercase overflow-hidden whitespace-nowrap pointer-events-none select-none">
        {eyebrow}
      </div>

      {/* Mobile media — full width at the top of the section */}
      <div className="lg:hidden relative w-full aspect-video overflow-hidden">
        <StoryMedia imageUrl={imageUrl} />
      </div>

      {/* Text content — stays inside the site container */}
      <div className="container mx-auto px-4 sm:px-6 pt-12 sm:pt-16 relative z-10">
        <div className="lg:w-1/2 lg:pr-12 xl:pr-20">
          {/* Eyebrow & Title */}
          <span className="text-secondary-surface-dark font-extrabold tracking-[0.2em] uppercase text-xl mb-3 block">
            {eyebrow}
          </span>
          <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-heading text-primary-text tracking-tight leading-tight mb-4 uppercase">
            The Story of <span className="text-accent-gold">Upmark</span>
          </h1>

          {/* Subtitle / Pull Quote */}
          <h2
            className="text-lg sm:text-xl md:text-2xl font-light italic text-muted-text mb-6 sm:mb-8"
            dangerouslySetInnerHTML={{ __html: subtitle }}
          />

          {/* Editorial Content */}
          <div
            className="gap-8 sm:gap-12
              [&>p]:mb-4 [&>p]:text-muted-text [&>p]:leading-relaxed [&>p]:font-light [&>p]:text-sm sm:[&>p]:text-base [&>p]:text-justify
              [&>p:first-of-type]:text-xl [&>p:first-of-type]:font-medium [&>p:first-of-type]:text-primary-text [&>p:first-of-type]:tracking-wide [&>p:first-of-type]:leading-snug
              [&>ul]:my-4 [&>ul]:border-y [&>ul]:border-primary-text/10 [&>ul]:py-4 [&>ul]:list-disc [&>ul]:pl-6 [&>ul>li]:text-primary-text [&>ul>li]:font-semibold [&>ul>li]:text-base sm:[&>ul>li]:text-lg [&>ul>li]:mb-4 [&>ul>li:last-child]:mb-0 [&>ul>li::marker]:text-accent-gold
              [&>p:last-child]:text-lg sm:[&>p:last-child]:text-xl [&>p:last-child]:font-bold [&>p:last-child]:text-accent-gold [&>p:last-child]:uppercase [&>p:last-child]:mt-6 [&>p:last-child]:break-inside-avoid"
            dangerouslySetInnerHTML={{ __html: descriptionHtml }}
          />
        </div>
      </div>

      {/* Desktop media — full-cover right half, pinned while text scrolls */}
      <div className="hidden lg:block absolute top-0 right-0 bottom-0 w-1/2">
        <div className="sticky top-0 h-screen w-full overflow-hidden group">
          <StoryMedia imageUrl={imageUrl} desktop />
        </div>
      </div>
    </div>
  );
}

function StoryMedia({
  imageUrl,
  desktop = false,
}: {
  imageUrl: string;
  desktop?: boolean;
}) {
  const mediaClass = desktop
    ? "w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-1000 group-hover:scale-105"
    : "w-full h-full object-cover";

  return (
    <>
      {imageUrl.match(/\.(mp4|webm|mov)$/i) ? (
        <video
          src={imageUrl}
          autoPlay
          loop
          muted
          playsInline
          className={mediaClass}
        />
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img src={imageUrl} alt="Upmark story" className={mediaClass} />
      )}

      {/* Elegant overlay caption — desktop only (hover reveal) */}
      {desktop && (
        <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700">
          <span className="text-white text-sm tracking-widest uppercase font-semibold">Our Story</span>
        </div>
      )}
    </>
  );
}
