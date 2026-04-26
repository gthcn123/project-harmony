import { useRef, useState, type MouseEvent } from "react";
import { Building2, MapPin, CalendarDays, Sparkles, ArrowUpRight } from "lucide-react";
import { Reveal } from "./Reveal";
import { useSiteData } from "./SiteDataProvider";
import { useLang } from "./LanguageProvider";
import { PhysicsOrbs } from "./PhysicsOrbs";

export function ExperienceSection() {
  const { data } = useSiteData();
  const { lang, t } = useLang();

  const labels = {
    period: t("Period", "الفترة"),
    company: t("Company", "الجهة"),
    highlights: t("Highlights", "أبرز الإنجازات"),
  };

  return (
    <section id="work" className="py-24 sm:py-32 relative overflow-hidden">
      {/* Physics orbs replace the boring grid — soft, lighter-blended, mouse-aware */}
      <PhysicsOrbs count={10} className="opacity-90" />

      {/* Soft top/bottom vignette only — keeps orbs visible in the middle */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(180deg, color-mix(in oklab, var(--background) 70%, transparent) 0%, transparent 18%, transparent 82%, color-mix(in oklab, var(--background) 70%, transparent) 100%)",
        }}
      />

      <div className="container mx-auto px-6 max-w-6xl relative z-10">
        <Reveal>
          <p className="text-xs uppercase tracking-[0.25em] opacity-55 mb-4">
            / 03 — {t("Experience", "الخبرة")}
          </p>
          <h2 className="font-display text-5xl sm:text-7xl tracking-[-0.04em] leading-[0.95] max-w-4xl">
            {t("Where I've ", "أين قضيت ")}
            <span
              className="italic"
              style={{ color: "color-mix(in oklab, var(--primary) 70%, currentColor)" }}
            >
              {t("put in the hours.", "ساعات العمل.")}
            </span>
          </h2>
          <p className="mt-5 text-base sm:text-lg opacity-65 max-w-2xl leading-relaxed">
            {t(
              "A timeline of roles where I've shipped real software, collaborated with thoughtful teams, and grown as an engineer.",
              "سجلٌّ مهني يرصد المحطات التي شحنت فيها برمجيات حقيقية وتعاونت مع فرق مميزة ونمَوت فيها كمهندس.",
            )}
          </p>
        </Reveal>

        <div className="mt-16 sm:mt-20 grid gap-6 sm:gap-7">
          {data.experience.map((exp, i) => {
            const l = lang === "ar" ? exp.ar : exp.en;
            return (
              <Reveal key={exp.company} delay={i * 0.08}>
                <ExperienceCard
                  period={exp.period}
                  company={exp.company}
                  role={l.role}
                  location={l.location}
                  description={l.description}
                  highlights={l.highlights}
                  index={i}
                  total={data.experience.length}
                  labels={labels}
                />
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function ExperienceCard({
  period,
  company,
  role,
  location,
  description,
  highlights,
  index,
  total,
  labels,
}: {
  period: string;
  company: string;
  role: string;
  location: string;
  description: string;
  highlights: string[];
  index: number;
  total: number;
  labels: { period: string; company: string; highlights: string };
}) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const r = el.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    el.style.setProperty("--mx", `${x}px`);
    el.style.setProperty("--my", `${y}px`);
    // Subtle 3D tilt — capped to ±3deg to stay refined.
    const px = (x / r.width - 0.5) * 2;
    const py = (y / r.height - 0.5) * 2;
    setTilt({ rx: -py * 2.2, ry: px * 2.2 });
  };

  const onLeave = () => setTilt({ rx: 0, ry: 0 });

  return (
    <div
      ref={cardRef}
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      className="group relative rounded-[28px] overflow-hidden transition-transform duration-500 will-change-transform"
      style={{
        transform: `perspective(1400px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transformStyle: "preserve-3d",
      }}
    >
      {/* Animated conic gradient border — exclusive look */}
      <div
        aria-hidden
        className="absolute inset-0 rounded-[28px] opacity-60 group-hover:opacity-100 transition-opacity duration-700"
        style={{
          background:
            "conic-gradient(from var(--angle, 0deg) at 50% 50%, color-mix(in oklab, var(--primary) 60%, transparent), transparent 28%, color-mix(in oklab, var(--primary) 30%, transparent) 55%, transparent 78%, color-mix(in oklab, var(--primary) 60%, transparent))",
          padding: 1,
          WebkitMask:
            "linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0)",
          WebkitMaskComposite: "xor",
          maskComposite: "exclude",
          animation: "experience-rotate 14s linear infinite",
        }}
      />

      {/* Glass body */}
      <div
        className="relative rounded-[28px] backdrop-blur-xl"
        style={{
          backgroundColor: "color-mix(in oklab, var(--background) 78%, transparent)",
          border: "1px solid color-mix(in oklab, currentColor 8%, transparent)",
        }}
      >
        {/* mouse-tracked spotlight */}
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 rounded-[28px] opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background:
              "radial-gradient(520px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklab, var(--primary) 16%, transparent), transparent 55%)",
          }}
        />

        {/* Vertical ribbon with index — left edge accent */}
        <div
          aria-hidden
          className="absolute top-0 bottom-0 left-0 w-[3px] rtl:left-auto rtl:right-0"
          style={{
            background:
              "linear-gradient(180deg, color-mix(in oklab, var(--primary) 70%, transparent), color-mix(in oklab, var(--primary) 10%, transparent))",
          }}
        />

        <div className="relative p-6 sm:p-10">
          {/* Header row: numbered chip + date pill */}
          <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
            <div className="flex items-center gap-3">
              <span
                className="inline-flex items-center justify-center h-9 w-9 rounded-2xl font-display text-sm tabular-nums"
                style={{
                  background:
                    "linear-gradient(135deg, color-mix(in oklab, var(--primary) 32%, transparent), color-mix(in oklab, var(--primary) 8%, transparent))",
                  border:
                    "1px solid color-mix(in oklab, var(--primary) 35%, transparent)",
                  color: "color-mix(in oklab, var(--primary) 90%, var(--foreground))",
                  boxShadow:
                    "0 6px 20px -8px color-mix(in oklab, var(--primary) 50%, transparent)",
                }}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span className="font-mono text-[11px] uppercase tracking-[0.25em] opacity-55">
                {labels.period} · {String(index + 1).padStart(2, "0")} / {String(total).padStart(2, "0")}
              </span>
            </div>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium tabular-nums"
              style={{
                background: "color-mix(in oklab, var(--primary) 14%, transparent)",
                color: "color-mix(in oklab, var(--primary) 80%, var(--foreground))",
                border: "1px solid color-mix(in oklab, var(--primary) 32%, transparent)",
              }}
            >
              <CalendarDays className="h-3.5 w-3.5" />
              {period}
            </span>
          </div>

          {/* Hairline */}
          <div
            className="h-px mb-7"
            style={{
              background:
                "linear-gradient(90deg, transparent, color-mix(in oklab, currentColor 18%, transparent), transparent)",
            }}
          />

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-8 sm:gap-10">
            {/* LEFT: company + role + location */}
            <div className="sm:col-span-5 relative">
              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] opacity-55 mb-3">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>{labels.company}</span>
                </div>
                <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-[-0.03em] leading-[1.05] inline-flex items-start gap-2 group/title">
                  <span>{company}</span>
                  <ArrowUpRight
                    className="h-5 w-5 mt-2 opacity-0 -translate-x-1 group-hover:opacity-60 group-hover:translate-x-0 transition-all duration-500"
                    style={{ color: "color-mix(in oklab, var(--primary) 80%, var(--foreground))" }}
                  />
                </h3>
                <p
                  className="mt-3 text-base sm:text-lg font-medium"
                  style={{ color: "color-mix(in oklab, var(--primary) 70%, var(--foreground))" }}
                >
                  {role}
                </p>
                <div className="mt-3 flex items-center gap-1.5 text-sm opacity-60">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{location}</span>
                </div>
              </div>
            </div>

            {/* RIGHT: description + highlights */}
            <div className="sm:col-span-7 relative z-10">
              <p className="text-[15px] sm:text-base leading-[1.75] opacity-80">
                {description}
              </p>

              {highlights.length > 0 && (
                <>
                  <div className="mt-6 mb-3 inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] opacity-55">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>{labels.highlights}</span>
                  </div>
                  <ul className="space-y-2.5">
                    {highlights.map((h, hi) => (
                      <li
                        key={h}
                        className="group/item flex items-start gap-3 text-sm sm:text-[15px] leading-relaxed opacity-85 rounded-lg p-2 -mx-2 transition-all hover:bg-foreground/[0.04] hover:translate-x-0.5 rtl:hover:-translate-x-0.5"
                        style={{ animation: `experience-fade-up 0.6s ${0.15 + hi * 0.07}s both ease-out` }}
                      >
                        <span
                          aria-hidden
                          className="mt-2 inline-block h-1.5 w-1.5 rounded-full shrink-0 transition-transform group-hover/item:scale-150"
                          style={{
                            background:
                              "linear-gradient(135deg, var(--primary), var(--primary-glow))",
                            boxShadow:
                              "0 0 0 3px color-mix(in oklab, var(--primary) 12%, transparent)",
                          }}
                        />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
