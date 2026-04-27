import type { ReactNode } from "react";

/**
 * SectionBand — alternating colored bands that wrap each main section.
 *
 * Each variant maps to a base background token AND, where applicable, a
 * brand-tinted gradient overlay so white surfaces never feel flat. The
 * overlay reads as a premium paper-to-indigo wash in light mode and a
 * subtle indigo deepening in dark mode.
 */
export type BandVariant = "light" | "dark" | "primary" | "surface" | "soft";

interface Props {
  variant: BandVariant;
  children: ReactNode;
  className?: string;
  id?: string;
  /** Show subtle grid pattern background */
  pattern?: "grid" | "grid-fine" | "grid-dots" | "mesh" | "aurora" | "none";
  /** Show top hairline divider */
  divider?: boolean;
  /** Round the bottom corners */
  roundBottom?: boolean;
  /** Round the top corners */
  roundTop?: boolean;
}

const variantClasses: Record<BandVariant, string> = {
  light: "bg-band-light text-band-light-foreground",
  dark: "bg-band-dark text-band-dark-foreground",
  primary: "bg-band-primary text-band-primary-foreground",
  surface: "bg-band-surface text-band-surface-foreground",
  soft: "bg-band-soft text-band-soft-foreground",
};

const variantGradient: Record<BandVariant, string | null> = {
  light: "var(--band-gradient-light)",
  surface: "var(--band-gradient-surface)",
  soft: "var(--band-gradient-soft)",
  dark: null,
  primary: null,
};

const patternClasses: Record<NonNullable<Props["pattern"]>, string> = {
  grid: "grid-bg",
  "grid-fine": "grid-bg-fine",
  "grid-dots": "grid-bg-dots",
  mesh: "mesh-bg",
  aurora: "aurora-bg",
  none: "",
};

export function SectionBand({
  variant,
  children,
  className = "",
  id,
  pattern = "none",
  divider = false,
  roundBottom = false,
  roundTop = false,
}: Props) {
  const radiusClasses = [
    roundTop ? "rounded-t-[2.5rem] sm:rounded-t-[3.5rem]" : "",
    roundBottom ? "rounded-b-[2.5rem] sm:rounded-b-[3.5rem]" : "",
  ].filter(Boolean).join(" ");
  const overlapClass = roundTop ? "-mt-10 sm:-mt-16" : "";
  const gradient = variantGradient[variant];
  return (
    <div
      id={id}
      data-band={variant}
      className={`relative isolate noise-overlay overflow-hidden ${variantClasses[variant]} ${radiusClasses} ${overlapClass} ${className}`}
      style={{
        zIndex: roundTop ? 1 : 0,
        ...(roundBottom || roundTop
          ? {
              boxShadow:
                "0 -20px 50px -30px color-mix(in oklab, currentColor 22%, transparent), 0 30px 60px -40px color-mix(in oklab, currentColor 25%, transparent)",
            }
          : {}),
      }}
    >
      {divider && (
        <div className="absolute top-0 left-0 right-0 section-divider opacity-60" />
      )}
      {/* Brand gradient wash — sits between the base color and the content
          layer. Only applied to light-tone variants where a flat white would
          otherwise look sterile. */}
      {gradient && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 -z-[2]"
          style={{ backgroundImage: gradient }}
        />
      )}
      {pattern !== "none" && (
        <div
          aria-hidden
          className={`pointer-events-none absolute inset-0 -z-[1] ${patternClasses[pattern]}`}
        />
      )}
      {children}
    </div>
  );
}
