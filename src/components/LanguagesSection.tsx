import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { TrendingUp, TrendingDown, Code2, ArrowUpRight } from "lucide-react";
import { Reveal } from "./Reveal";
import { useSiteData } from "./SiteDataProvider";
import { useLang } from "./LanguageProvider";

/**
 * LanguagesSection — dashboard-style layout inspired by an analytics panel.
 *
 * Anatomy (matches reference):
 *  - Top stats row (4 KPI cards) summarizing the language portfolio.
 *  - Center: a half-circle gauge (Total Performance) showing the leading
 *    language's share, with a soft glowing track and a "Details" CTA.
 *  - Right: a stacked list of language "rows" (like team rows) with avatar
 *    initial, name, percentage and a tiny progress sliver.
 *
 * Hover any row → the gauge + KPI focus on that language.
 * Fully RTL-safe, theme-aware (uses oklch tokens), and respects
 * prefers-reduced-motion.
 */
export function LanguagesSection() {
  const { data } = useSiteData();
  const { t, lang: uiLang } = useLang();
  const reduce = useReducedMotion();

  const langs = useMemo(
    () =>
      [...data.languages]
        .filter((l) => l.percent > 0)
        .sort((a, b) => b.percent - a.percent),
    [data.languages],
  );

  const total = useMemo(
    () => langs.reduce((s, l) => s + l.percent, 0) || 1,
    [langs],
  );

  // Distinct on-brand colors derived from --primary by hue rotation.
  const colorFor = (i: number, n: number) => {
    const spread = 130;
    const offset = n <= 1 ? 0 : (i / Math.max(n - 1, 1) - 0.5) * spread;
    return `oklch(0.66 0.17 calc(var(--primary-hue, 255) + ${offset}))`;
  };

  const [active, setActive] = useState<number | null>(null);
  const focusedIndex = active ?? 0;
  const focused = langs[focusedIndex];

  // KPI calculations
  const top = langs[0];
  const breadth = langs.length;
  const topShare = top ? Math.round((top.percent / total) * 100) : 0;
  const diversity = Math.round(
    100 - ((top?.percent ?? 0) / total) * 100,
  ); // how spread the portfolio is

  return (
    <section
      id="languages"
      className="py-24 sm:py-32 relative overflow-hidden"
    >
      {/* Soft brand glows */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -left-32 rtl:left-auto rtl:-right-32 h-[420px] w-[420px] rounded-full opacity-[0.18] blur-3xl"
        style={{ background: "color-mix(in oklab, var(--primary) 60%, transparent)" }}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -bottom-40 -right-32 rtl:right-auto rtl:-left-32 h-[460px] w-[460px] rounded-full opacity-[0.14] blur-3xl"
        style={{ background: "color-mix(in oklab, var(--primary-glow) 55%, transparent)" }}
      />

      <div className="container mx-auto px-6 max-w-7xl relative">
        {/* ───────── Section header (kept on-brand) ───────── */}
        <Reveal>
          <div className="flex items-center gap-3 mb-4">
            <span
              aria-hidden
              className="h-px w-10"
              style={{ background: "color-mix(in oklab, var(--primary) 60%, transparent)" }}
            />
            <p className="text-xs uppercase tracking-[0.28em] opacity-60 font-mono">
              / 06 — {t("Languages", "اللغات")}
            </p>
          </div>
          <h2 className="font-display text-5xl sm:text-7xl tracking-[-0.04em] leading-[0.95] max-w-4xl">
            {t("Fluent in ", "أتحدث ")}
            <span className="italic gradient-text-primary">
              {t("many tongues.", "لغات عديدة.")}
            </span>
          </h2>
          <p className="mt-5 text-base sm:text-lg opacity-65 max-w-2xl leading-relaxed">
            {t(
              "A live dashboard of the programming languages I reach for most — measured by where my hours actually go.",
              "لوحة حية تستعرض لغات البرمجة التي أعتمد عليها يوميًا — مرتبطة بحجم الوقت الفعلي الذي أقضيه في كلٍ منها.",
            )}
          </p>
        </Reveal>

        {/* ───────── Dashboard panel ───────── */}
        <Reveal delay={0.05}>
          <div
            className="mt-12 sm:mt-16 rounded-[28px] p-5 sm:p-8 lg:p-10 relative overflow-hidden"
            style={{
              background:
                "color-mix(in oklab, var(--card) 92%, var(--primary) 4%)",
              border:
                "1px solid color-mix(in oklab, var(--primary) 12%, var(--border))",
              boxShadow:
                "0 30px 80px -40px color-mix(in oklab, var(--primary) 35%, transparent), inset 0 1px 0 color-mix(in oklab, var(--background) 60%, transparent)",
            }}
          >
            {/* faint inner grid */}
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0 opacity-[0.5]"
              style={{
                backgroundImage:
                  "linear-gradient(to right, color-mix(in oklab, var(--foreground) 4%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in oklab, var(--foreground) 4%, transparent) 1px, transparent 1px)",
                backgroundSize: "44px 44px",
                maskImage:
                  "radial-gradient(ellipse at center, black 40%, transparent 80%)",
              }}
            />

            {/* ─── Top KPI row ─── */}
            <div className="relative grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <KpiCard
                label={t("Languages", "اللغات")}
                value={breadth.toString()}
                hint={t("In rotation", "قيد الاستخدام")}
                trend="up"
                delta="+2"
              />
              <KpiCard
                label={t("Top language", "الأبرز")}
                value={`${topShare}%`}
                hint={top?.name ?? "—"}
                trend="up"
                delta={`${topShare}%`}
              />
              <KpiCard
                label={t("Diversity", "التنوّع")}
                value={`${diversity}%`}
                hint={t("Portfolio spread", "اتساع المحفظة")}
                trend={diversity > 70 ? "up" : "down"}
                delta={diversity > 70 ? "+8%" : "-4%"}
              />
              <KpiCard
                label={t("Focus", "التركيز")}
                value={focused?.name ?? "—"}
                hint={`${focused?.percent ?? 0}% ${t("share", "حصة")}`}
                trend="up"
                delta={`${focused?.percent ?? 0}%`}
                accent
              />
            </div>

            {/* ─── Main grid: chart + list ─── */}
            <div className="relative mt-6 sm:mt-8 grid lg:grid-cols-12 gap-5 sm:gap-6">
              {/* Chart card */}
              <div
                className="lg:col-span-7 rounded-2xl p-5 sm:p-7 relative overflow-hidden"
                style={{
                  background:
                    "color-mix(in oklab, var(--background) 70%, transparent)",
                  border:
                    "1px solid color-mix(in oklab, var(--foreground) 8%, transparent)",
                }}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div>
                    <h3 className="font-display text-lg sm:text-xl tracking-tight">
                      {t("Language Performance", "أداء اللغات")}
                    </h3>
                    <p className="text-xs opacity-60 mt-1">
                      {t("Share of weekly coding time", "حصة وقت البرمجة الأسبوعي")}
                    </p>
                  </div>
                  <span
                    className="text-[10px] uppercase tracking-[0.22em] font-mono px-2.5 py-1 rounded-full"
                    style={{
                      background:
                        "color-mix(in oklab, var(--primary) 14%, transparent)",
                      color:
                        "color-mix(in oklab, var(--primary) 90%, var(--foreground))",
                      border:
                        "1px solid color-mix(in oklab, var(--primary) 28%, transparent)",
                    }}
                  >
                    {t("Live", "مباشر")}
                  </span>
                </div>

                <Gauge
                  langs={langs}
                  total={total}
                  colorFor={colorFor}
                  active={active}
                  setActive={setActive}
                  reduce={!!reduce}
                  centerHint={t("of total", "من الإجمالي")}
                  ctaLabel={t("View Details", "عرض التفاصيل")}
                  rtl={uiLang === "ar"}
                />
              </div>

              {/* List card */}
              <div
                className="lg:col-span-5 rounded-2xl p-4 sm:p-5 relative"
                style={{
                  background:
                    "color-mix(in oklab, var(--background) 70%, transparent)",
                  border:
                    "1px solid color-mix(in oklab, var(--foreground) 8%, transparent)",
                }}
              >
                <div className="flex items-center justify-between px-2 mb-3">
                  <h3 className="font-display text-base sm:text-lg tracking-tight">
                    {t("Language List", "قائمة اللغات")}
                  </h3>
                  <span className="text-[10px] uppercase tracking-[0.22em] opacity-55 font-mono">
                    {breadth} {t("items", "عنصر")}
                  </span>
                </div>

                <div className="space-y-1.5 max-h-[420px] overflow-y-auto pr-1 -mr-1 scroll-smooth">
                  {langs.map((l, i) => (
                    <LangRow
                      key={l.name}
                      index={i}
                      name={l.name}
                      percent={l.percent}
                      color={colorFor(i, langs.length)}
                      isActive={focusedIndex === i}
                      onHover={() => setActive(i)}
                      onLeave={() => setActive(null)}
                      reduce={!!reduce}
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ─────────────────────────── KPI Card ─────────────────────────── */

function KpiCard({
  label,
  value,
  hint,
  trend,
  delta,
  accent,
}: {
  label: string;
  value: string;
  hint: string;
  trend: "up" | "down";
  delta: string;
  accent?: boolean;
}) {
  const TrendIcon = trend === "up" ? TrendingUp : TrendingDown;
  return (
    <div
      className="relative rounded-2xl p-4 sm:p-5 transition-colors"
      style={{
        background: accent
          ? "color-mix(in oklab, var(--primary) 10%, var(--background))"
          : "color-mix(in oklab, var(--background) 80%, transparent)",
        border: `1px solid ${
          accent
            ? "color-mix(in oklab, var(--primary) 30%, transparent)"
            : "color-mix(in oklab, var(--foreground) 8%, transparent)"
        }`,
      }}
    >
      <p className="text-[11px] uppercase tracking-[0.2em] opacity-60 font-mono">
        {label}
      </p>
      <div className="mt-2 flex items-baseline gap-2 flex-wrap">
        <span className="font-display text-2xl sm:text-3xl tracking-tight tabular-nums truncate max-w-full">
          {value}
        </span>
        <span
          className="inline-flex items-center gap-1 text-[11px] font-medium px-1.5 py-0.5 rounded-md tabular-nums"
          style={{
            background:
              trend === "up"
                ? "color-mix(in oklab, oklch(0.75 0.17 150) 22%, transparent)"
                : "color-mix(in oklab, oklch(0.7 0.18 25) 22%, transparent)",
            color:
              trend === "up"
                ? "oklch(0.55 0.17 150)"
                : "oklch(0.55 0.2 25)",
          }}
        >
          <TrendIcon className="h-3 w-3" />
          {delta}
        </span>
      </div>
      <p className="mt-1.5 text-xs opacity-60 truncate">{hint}</p>
    </div>
  );
}

/* ─────────────────────────── Gauge (half-circle) ─────────────────────────── */

function Gauge({
  langs,
  total,
  colorFor,
  active,
  setActive,
  reduce,
  centerHint,
  ctaLabel,
  rtl,
}: {
  langs: { name: string; percent: number }[];
  total: number;
  colorFor: (i: number, n: number) => string;
  active: number | null;
  setActive: (i: number | null) => void;
  reduce: boolean;
  centerHint: string;
  ctaLabel: string;
  rtl: boolean;
}) {
  const SIZE = 320;
  const STROKE = 26;
  const R = (SIZE - STROKE) / 2;
  const CX = SIZE / 2;
  const CY = SIZE / 2;
  // Half circle: arc from 180° to 360° (bottom hidden — only top half visible).
  const HALF = Math.PI * R; // length of half perimeter

  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [drawn, setDrawn] = useState(reduce);
  useEffect(() => {
    if (inView) setDrawn(true);
  }, [inView]);

  const focusedIndex = active ?? 0;
  const focused = langs[focusedIndex];
  const focusedPct = focused
    ? Math.round((focused.percent / total) * 100)
    : 0;

  // Build half-circle slice arcs (top half only)
  let acc = 0;
  const slices = langs.map((l, i) => {
    const frac = l.percent / total;
    const len = HALF * frac;
    const offset = acc;
    acc += len;
    return {
      i,
      name: l.name,
      len,
      offset,
      color: colorFor(i, langs.length),
    };
  });

  return (
    <div className="relative mt-2">
      <div
        className="relative mx-auto"
        style={{ width: SIZE, height: SIZE / 2 + 24 }}
      >
        {/* Halo behind gauge */}
        <div
          aria-hidden
          className="absolute left-1/2 -translate-x-1/2 top-2 rounded-full blur-2xl opacity-40"
          style={{
            width: SIZE * 0.7,
            height: SIZE * 0.35,
            background:
              "color-mix(in oklab, var(--primary) 35%, transparent)",
          }}
        />

        <svg
          ref={ref}
          viewBox={`0 0 ${SIZE} ${SIZE / 2 + 24}`}
          width={SIZE}
          height={SIZE / 2 + 24}
          className="relative"
          // We want the arc to start at the LEFT side and sweep to the right.
          // The native SVG circle starts at 3 o'clock; rotating -180° puts the
          // start at 9 o'clock and the visible top half covers 9→12→3 o'clock.
          style={{ transform: "rotate(180deg) scaleX(-1)" }}
        >
          {/* Track (full half) */}
          <circle
            cx={CX}
            cy={CY}
            r={R}
            fill="none"
            strokeWidth={STROKE}
            strokeLinecap="round"
            stroke="color-mix(in oklab, currentColor 8%, transparent)"
            strokeDasharray={`${HALF} ${HALF * 2}`}
          />

          {/* Slices */}
          {slices.map((s) => {
            const isActive = focusedIndex === s.i;
            const dim = active !== null && !isActive ? 0.35 : 1;
            return (
              <circle
                key={s.name}
                cx={CX}
                cy={CY}
                r={R}
                fill="none"
                stroke={s.color}
                strokeWidth={isActive ? STROKE + 4 : STROKE}
                strokeLinecap="butt"
                // Two-segment dasharray: visible chunk, then the rest (incl. bottom half)
                strokeDasharray={`${drawn ? s.len : 0} ${HALF * 2}`}
                strokeDashoffset={-s.offset}
                style={{
                  opacity: dim,
                  transition:
                    "stroke-dasharray 1.1s cubic-bezier(0.22,1,0.36,1), stroke-width 0.3s ease, opacity 0.3s ease",
                  cursor: "pointer",
                  filter: isActive
                    ? `drop-shadow(0 0 6px ${s.color})`
                    : "none",
                }}
                onMouseEnter={() => setActive(s.i)}
                onMouseLeave={() => setActive(null)}
              />
            );
          })}
        </svg>

        {/* Endpoint labels */}
        <span
          className="absolute bottom-6 text-[10px] uppercase tracking-[0.22em] opacity-50 font-mono"
          style={{ left: rtl ? "auto" : 8, right: rtl ? 8 : "auto" }}
        >
          0%
        </span>
        <span
          className="absolute bottom-6 text-[10px] uppercase tracking-[0.22em] opacity-50 font-mono"
          style={{ right: rtl ? "auto" : 8, left: rtl ? 8 : "auto" }}
        >
          100%
        </span>

        {/* Center value */}
        <div className="absolute inset-x-0 top-[38%] flex flex-col items-center text-center pointer-events-none">
          <motion.div
            key={focused?.name ?? "default"}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <span className="text-[10px] uppercase tracking-[0.25em] opacity-55 font-mono">
              {focused?.name ?? "—"}
            </span>
            <span className="font-display text-4xl sm:text-5xl tracking-tight tabular-nums leading-none mt-1">
              {focusedPct}
              <span className="text-2xl opacity-60">%</span>
            </span>
            <span className="text-[11px] opacity-55 mt-1">{centerHint}</span>
          </motion.div>
        </div>
      </div>

      {/* CTA pill — mirrors the reference's "Guide Views" button */}
      <div className="mt-3 flex justify-center">
        <button
          type="button"
          onClick={() => {
            const list = document.getElementById("languages");
            list?.scrollIntoView({ behavior: "smooth", block: "center" });
          }}
          className="group inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium transition-all hover:scale-[1.02] active:scale-[0.98]"
          style={{
            background:
              "linear-gradient(135deg, var(--primary), var(--primary-glow))",
            color: "var(--primary-foreground)",
            boxShadow:
              "0 12px 30px -12px color-mix(in oklab, var(--primary) 70%, transparent)",
          }}
        >
          <Code2 className="h-4 w-4" />
          {ctaLabel}
          <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5" />
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────── Language Row ─────────────────────────── */

function LangRow({
  index,
  name,
  percent,
  color,
  isActive,
  onHover,
  onLeave,
  reduce,
}: {
  index: number;
  name: string;
  percent: number;
  color: string;
  isActive: boolean;
  onHover: () => void;
  onLeave: () => void;
  reduce: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-40px" });

  return (
    <div
      ref={ref}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      className="group relative rounded-xl px-3 py-2.5 transition-all cursor-default flex items-center gap-3"
      style={{
        backgroundColor: isActive
          ? "color-mix(in oklab, var(--primary) 8%, transparent)"
          : "transparent",
        border: `1px solid ${
          isActive
            ? "color-mix(in oklab, var(--primary) 25%, transparent)"
            : "transparent"
        }`,
      }}
    >
      {/* Initial avatar */}
      <span
        aria-hidden
        className="h-9 w-9 shrink-0 rounded-full flex items-center justify-center text-[13px] font-semibold tabular-nums transition-transform duration-300 group-hover:scale-105"
        style={{
          background: `linear-gradient(135deg, ${color}, color-mix(in oklab, ${color} 50%, var(--primary-glow)))`,
          color: "var(--primary-foreground)",
          boxShadow: `0 6px 18px -8px ${color}`,
        }}
      >
        {name.slice(0, 2).toUpperCase()}
      </span>

      {/* Name + thin progress sliver */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <span className="font-medium text-[14px] truncate">{name}</span>
          <span
            className="font-mono text-xs tabular-nums opacity-75"
            style={{
              color: isActive
                ? "color-mix(in oklab, var(--primary) 80%, currentColor)"
                : undefined,
            }}
          >
            {percent}%
          </span>
        </div>
        <div
          className="mt-1.5 h-1 rounded-full overflow-hidden"
          style={{
            backgroundColor:
              "color-mix(in oklab, currentColor 8%, transparent)",
          }}
        >
          <motion.div
            className="h-full rounded-full"
            initial={{ width: reduce ? `${percent}%` : 0 }}
            animate={
              inView
                ? { width: `${percent}%` }
                : { width: reduce ? `${percent}%` : 0 }
            }
            transition={{
              duration: 1,
              delay: 0.08 + index * 0.04,
              ease: [0.22, 1, 0.36, 1],
            }}
            style={{
              background: `linear-gradient(90deg, ${color}, color-mix(in oklab, ${color} 60%, var(--primary-glow)))`,
              boxShadow: isActive
                ? `0 0 10px color-mix(in oklab, ${color} 60%, transparent)`
                : "none",
            }}
          />
        </div>
      </div>
    </div>
  );
}
