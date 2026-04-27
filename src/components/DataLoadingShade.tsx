import { useEffect, useState } from "react";
import { useSiteData } from "./SiteDataProvider";

/**
 * DataLoadingShade — a full-viewport shimmer cascade that sits above the
 * page while the SiteDataProvider is fetching the singleton row from the
 * database for the first time. Renders a rough silhouette of the layout
 * (hero block, marquee strip, alternating section blocks) so the shape
 * of the upcoming content is immediately telegraphed instead of a blank
 * flash. Fades out smoothly once data is ready.
 */
export function DataLoadingShade() {
  const { loading } = useSiteData();
  const [mounted, setMounted] = useState(loading);

  useEffect(() => {
    if (loading) {
      setMounted(true);
      return;
    }
    // Keep the overlay mounted briefly so the fade-out animation plays.
    const t = setTimeout(() => setMounted(false), 700);
    return () => clearTimeout(t);
  }, [loading]);

  if (!mounted) return null;

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[55] overflow-hidden transition-opacity duration-500"
      style={{
        opacity: loading ? 1 : 0,
        background:
          "linear-gradient(180deg, var(--background) 0%, color-mix(in oklab, var(--background) 92%, var(--primary) 8%) 100%)",
      }}
    >
      <div className="container mx-auto px-6 max-w-7xl py-10 sm:py-16 flex flex-col gap-8 sm:gap-12">
        {/* Hero block */}
        <div className="flex flex-col gap-4 sm:gap-6 mt-6 sm:mt-12">
          <div className="skeleton skeleton-soft h-3 w-32 rounded-full" />
          <div className="skeleton skeleton-brand h-12 sm:h-20 w-3/4 rounded-2xl" />
          <div className="skeleton skeleton-brand h-12 sm:h-20 w-1/2 rounded-2xl" />
          <div className="skeleton skeleton-soft h-3 w-2/3 rounded-full mt-3" />
          <div className="skeleton skeleton-soft h-3 w-1/2 rounded-full" />
          <div className="flex gap-3 mt-4">
            <div className="skeleton h-10 w-32 rounded-full" />
            <div className="skeleton skeleton-soft h-10 w-32 rounded-full" />
          </div>
        </div>

        {/* Marquee strip */}
        <div className="skeleton skeleton-soft h-8 w-full rounded-full opacity-70" />

        {/* Section blocks */}
        <div className="hidden sm:grid grid-cols-1 sm:grid-cols-3 gap-6 mt-4">
          <div className="skeleton skeleton-brand h-40 rounded-2xl" />
          <div className="skeleton h-40 rounded-2xl" />
          <div className="skeleton skeleton-soft h-40 rounded-2xl" />
        </div>
      </div>
    </div>
  );
}
