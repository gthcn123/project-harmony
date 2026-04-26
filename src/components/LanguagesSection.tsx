import { useEffect, useMemo, useRef, useState } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import { Code2 } from "lucide-react";
import { Reveal } from "./Reveal";
import { useSiteData } from "./SiteDataProvider";
import { useLang } from "./LanguageProvider";

/**
 * LanguagesSection — donut + animated bars showing language distribution.
 *
 * Design:
 *  - Left: SVG donut chart, each slice tinted from the brand --primary using
 *    rotating hue offsets so it stays on-palette in both themes.
 *  - Right: a list of bars that fill from 0 → percent on scroll-in, with a
 *    hover sync to the donut (active slice expands).
 *  - Fully RTL-safe and respects prefers-reduced-motion.
 */
export function LanguagesSection() {
  const { data } = useSiteData();
  const { t } = useLang();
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

  // Color generator — derive distinct hues from var(--primary) using oklch.
  // We approximate via hsl rotation around a base hue mapped from primary.
  const colorFor = (i: number, n: number) => {
    // spread hues ±60° from primary's hue
    const spread = 120;
    const offset = n <= 1 ? 0 : (i / (n - 1) - 0.5) * spread;
    return `oklch(0.62 0.18 calc(var(--primary-hue, 255) + ${offset}))`;
  };

  const [active, setActive] = useState<number | null>(null);

  return (
    <section
      id="languages"
      className="py-24 sm:py-32 relative overflow-hidden"
    >
      {/* Soft brand glow */}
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
              "A breakdown of the programming languages I reach for most — measured by where my hours actually go.",
              "نظرة على لغات البرمجة التي أعتمد عليها يوميًا — مرتبطة بحجم الوقت الفعلي الذي أقضيه في كلٍ منها.",
            )}
          </p>
        </Reveal>

        <div className="mt-14 sm:mt-20 grid lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* === DONUT === */}
          <Reveal className="lg:col-span-5 flex justify-center">
            <Donut
              langs={langs}
              total={total}
              colorFor={colorFor}
              active={active}
              setActive={setActive}
              reduce={!!reduce}
              centerLabel={t("Languages", "لغات")}
            />
          </Reveal>

          {/* === BARS === */}
          <div className="lg:col-span-7 space-y-4">
            {langs.map((l, i) => (
              <LangBar
                key={l.name}
                index={i}
                name={l.name}
                percent={l.percent}
                color={colorFor(i, langs.length)}
                isActive={active === i}
                onHover={() => setActive(i)}
                onLeave={() => setActive(null)}
                reduce={!!reduce}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── Donut ─────────────────────────── */

function Donut({
  langs,
  total,
  colorFor,
  active,
  setActive,
  reduce,
  centerLabel,
}: {
  langs: { name: string; percent: number }[];
  total: number;
  colorFor: (i: number, n: number) => string;
  active: number | null;
  setActive: (i: number | null) => void;
  reduce: boolean;
  centerLabel: string;
}) {
  const SIZE = 280;
  const STROKE = 28;
  const R = (SIZE - STROKE) / 2;
  const C = 2 * Math.PI * R;

  const ref = useRef<SVGSVGElement>(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });
  const [drawn, setDrawn] = useState(reduce);

  useEffect(() => {
    if (inView) setDrawn(true);
  }, [inView]);

  // Pre-compute slice offsets
  let acc = 0;
  const slices = langs.map((l, i) => {
    const frac = l.percent / total;
    const len = C * frac;
    const offset = -acc;
    acc += len;
    return {
      i,
      name: l.name,
      percent: l.percent,
      len,
      offset,
      color: colorFor(i, langs.length),
    };
  });

  const activeLang = active !== null ? langs[active] : null;

  return (
    <div className="relative" style={{ width: SIZE, height: SIZE }}>
      {/* outer halo */}
      <div
        aria-hidden
        className="absolute inset-4 rounded-full blur-2xl opacity-40"
        style={{ background: "color-mix(in oklab, var(--primary) 35%, transparent)" }}
      />

      <svg
        ref={ref}
        viewBox={`0 0 ${SIZE} ${SIZE}`}
        width={SIZE}
        height={SIZE}
        className="relative -rotate-90"
      >
        {/* Track */}
        <circle
          cx={SIZE / 2}
          cy={SIZE / 2}
          r={R}
          fill="none"
          strokeWidth={STROKE}
          stroke="color-mix(in oklab, currentColor 8%, transparent)"
        />
        {slices.map((s) => {
          const isActive = active === s.i;
          const isOther = active !== null && !isActive;
          return (
            <motion.circle
              key={s.name}
              cx={SIZE / 2}
              cy={SIZE / 2}
              r={R}
              fill="none"
              stroke={s.color}
              strokeWidth={isActive ? STROKE + 6 : STROKE}
              strokeLinecap="butt"
              strokeDasharray={`${s.len} ${C}`}
              strokeDashoffset={drawn ? s.offset : -s.offset - C}
              style={{
                opacity: isOther ? 0.35 : 1,
                transition:
                  "stroke-dashoffset 1.1s cubic-bezier(0.22,1,0.36,1), stroke-width 0.35s ease, opacity 0.3s ease",
                cursor: "pointer",
              }}
              onMouseEnter={() => setActive(s.i)}
              onMouseLeave={() => setActive(null)}
            />
          );
        })}
      </svg>

      {/* Center label */}
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
        <motion.div
          key={activeLang?.name ?? "default"}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center"
        >
          {activeLang ? (
            <>
              <span className="font-display text-4xl tracking-tight tabular-nums">
                {activeLang.percent}
                <span className="text-2xl opacity-60">%</span>
              </span>
              <span className="mt-1 text-sm font-medium opacity-80 max-w-[140px] truncate">
                {activeLang.name}
              </span>
            </>
          ) : (
            <>
              <Code2
                className="h-6 w-6 mb-2 opacity-70"
                style={{ color: "color-mix(in oklab, var(--primary) 70%, currentColor)" }}
              />
              <span className="font-display text-4xl tracking-tight tabular-nums">
                {langs.length}
              </span>
              <span className="mt-1 text-[11px] uppercase tracking-[0.25em] opacity-55">
                {centerLabel}
              </span>
            </>
          )}
        </motion.div>
      </div>
    </div>
  );
}

/* ─────────────────────────── Bar ─────────────────────────── */

function LangBar({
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
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <div
      ref={ref}
      onMouseEnter={onHover}
      onMouseLeave={onLeave}
      className="group relative rounded-2xl px-4 sm:px-5 py-3.5 transition-colors cursor-default"
      style={{
        backgroundColor: isActive
          ? "color-mix(in oklab, var(--primary) 6%, transparent)"
          : "transparent",
        border: `1px solid ${
          isActive
            ? "color-mix(in oklab, var(--primary) 28%, transparent)"
            : "color-mix(in oklab, currentColor 10%, transparent)"
        }`,
      }}
    >
      {/* Top row: name + percent */}
      <div className="flex items-center justify-between gap-3 mb-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span
            aria-hidden
            className="h-2.5 w-2.5 rounded-full shrink-0 transition-transform duration-300 group-hover:scale-125"
            style={{
              background: color,
              boxShadow: `0 0 0 3px color-mix(in oklab, ${color} 18%, transparent)`,
            }}
          />
          <span className="font-medium text-[15px] truncate">{name}</span>
        </div>
        <span
          className="font-mono text-sm tabular-nums opacity-80"
          style={{
            color: isActive ? "color-mix(in oklab, var(--primary) 80%, currentColor)" : undefined,
          }}
        >
          {percent}%
        </span>
      </div>

      {/* Bar track */}
      <div
        className="relative h-1.5 rounded-full overflow-hidden"
        style={{
          backgroundColor: "color-mix(in oklab, currentColor 8%, transparent)",
        }}
      >
        <motion.div
          className="absolute inset-y-0 left-0 rtl:left-auto rtl:right-0 rounded-full"
          initial={{ width: reduce ? `${percent}%` : 0 }}
          animate={inView ? { width: `${percent}%` } : { width: reduce ? `${percent}%` : 0 }}
          transition={{
            duration: 1.1,
            delay: 0.1 + index * 0.06,
            ease: [0.22, 1, 0.36, 1],
          }}
          style={{
            background: `linear-gradient(90deg, ${color}, color-mix(in oklab, ${color} 60%, var(--primary-glow)))`,
            boxShadow: isActive
              ? `0 0 14px color-mix(in oklab, ${color} 60%, transparent)`
              : "none",
          }}
        />
      </div>
    </div>
  );
}
