import { Reveal } from "./Reveal";
import { useSiteData } from "./SiteDataProvider";
import { useLang } from "./LanguageProvider";
import { GrowingAccent } from "./GrowingAccent";
import { useRef, type MouseEvent } from "react";
import { Building2, MapPin, CalendarDays, Sparkles } from "lucide-react";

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
      <div
        className="pointer-events-none absolute -top-40 -right-40 h-[500px] w-[500px] rounded-full opacity-25 blur-3xl"
        style={{ background: "color-mix(in oklab, var(--primary) 60%, transparent)" }}
      />
      <div className="container mx-auto px-6 max-w-6xl relative">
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

        <div className="mt-16 sm:mt-20 grid gap-5 sm:gap-6">
          {data.experience.map((exp, i) => {
            const l = lang === "ar" ? exp.ar : exp.en;
            return (
              <Reveal key={exp.company} delay={i * 0.07}>
                <ExperienceCard
                  period={exp.period}
                  company={exp.company}
                  role={l.role}
                  location={l.location}
                  description={l.description}
                  highlights={l.highlights}
                  index={i}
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
  labels,
}: {
  period: string;
  company: string;
  role: string;
  location: string;
  description: string;
  highlights: string[];
  index: number;
  labels: { period: string; company: string; highlights: string };
}) {
  const cardRef = useRef<HTMLDivElement>(null);

  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--mx", `${e.clientX - r.left}px`);
    el.style.setProperty("--my", `${e.clientY - r.top}px`);
  };

  return (
    <div
      ref={cardRef}
      onMouseMove={onMove}
      className="group relative h-full rounded-3xl overflow-hidden transition-all duration-500 hover-lift"
      style={{
        backgroundColor: "color-mix(in oklab, currentColor 5%, transparent)",
        borderWidth: 1,
        borderStyle: "solid",
        borderColor: "color-mix(in oklab, currentColor 12%, transparent)",
      }}
    >
      {/* soft primary glow on hover */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full opacity-0 group-hover:opacity-60 blur-3xl transition-opacity duration-700"
        style={{ background: "color-mix(in oklab, var(--primary) 45%, transparent)" }}
      />

      {/* mouse-tracked spotlight */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{
          background:
            "radial-gradient(420px circle at var(--mx, 50%) var(--my, 50%), color-mix(in oklab, var(--primary) 12%, transparent), transparent 60%)",
        }}
      />

      <div className="relative p-6 sm:p-10">
          {/* Header row: index + date pill */}
          <div className="flex items-center justify-between gap-4 mb-6 flex-wrap">
            <span className="font-mono text-[11px] uppercase tracking-[0.25em] opacity-50">
              {String(index + 1).padStart(2, "0")} / {labels.period}
            </span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium tabular-nums"
              style={{
                background: "color-mix(in oklab, var(--primary) 14%, transparent)",
                color: "color-mix(in oklab, var(--primary) 75%, var(--foreground))",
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
              {/* growing accent behind the title */}
              <GrowingAccent
                size="lg"
                absolute
                blur
                className="-top-6 -left-6 rtl:left-auto rtl:-right-6 -z-0 opacity-70"
              />

              <div className="relative z-10">
                <div className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.22em] opacity-55 mb-3">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>{labels.company}</span>
                </div>
                <h3 className="font-display text-3xl sm:text-4xl lg:text-5xl tracking-[-0.03em] leading-[1.05]">
                  {company}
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
                    {highlights.map((h) => (
                      <li
                        key={h}
                        className="group/item flex items-start gap-3 text-sm sm:text-[15px] leading-relaxed opacity-85 rounded-lg p-2 -mx-2 transition-colors hover:bg-foreground/[0.03]"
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
  );
}
