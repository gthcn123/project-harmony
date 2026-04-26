import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "framer-motion";
import { ArrowDown, Github, Mail, Sparkles } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, type PointerEvent } from "react";
import { MagneticButton } from "./MagneticButton";
import faresImg from "@/assets/fares.jpg";
import { DotPattern } from "./Patterns";
import { useSiteData } from "./SiteDataProvider";
import { useLang } from "./LanguageProvider";

export function Hero() {
  const { data } = useSiteData();
  const { lang, t } = useLang();
  const p = data.personal;
  const loc = lang === "ar" ? p.ar : p.en;
  const heroWords =
    lang === "ar"
      ? data.hero?.words_ar?.length
        ? data.hero.words_ar
        : ["مهندس.", "صانع.", "ثنائي اللغة."]
      : data.hero?.words_en?.length
        ? data.hero.words_en
        : ["Engineer.", "Builder.", "Bilingual."];

  const reduce = useReducedMotion();

  // Pointer-driven parallax for the headline (gentle, springy).
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const px = useMotionValue(0);
  const py = useMotionValue(0);
  const sx = useSpring(px, { stiffness: 60, damping: 18, mass: 0.6 });
  const sy = useSpring(py, { stiffness: 60, damping: 18, mass: 0.6 });
  const headlineX = useTransform(sx, [-0.5, 0.5], [-12, 12]);
  const headlineY = useTransform(sy, [-0.5, 0.5], [-6, 6]);

  // Avatar: pointer tilt + scroll parallax-free spring float.
  const avatarRef = useRef<HTMLDivElement>(null);
  const ax = useMotionValue(0);
  const ay = useMotionValue(0);
  const asx = useSpring(ax, { stiffness: 180, damping: 16, mass: 0.5 });
  const asy = useSpring(ay, { stiffness: 180, damping: 16, mass: 0.5 });
  const avatarRotX = useTransform(asy, [-0.5, 0.5], [10, -10]);
  const avatarRotY = useTransform(asx, [-0.5, 0.5], [-12, 12]);

  useEffect(() => {
    if (reduce) return;
    const onMove = (e: globalThis.PointerEvent) => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      px.set(e.clientX / w - 0.5);
      py.set(e.clientY / h - 0.5);
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [reduce, px, py]);

  const handleAvatarMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reduce) return;
    const rect = e.currentTarget.getBoundingClientRect();
    ax.set((e.clientX - rect.left) / rect.width - 0.5);
    ay.set((e.clientY - rect.top) / rect.height - 0.5);
  };
  const handleAvatarLeave = () => {
    ax.set(0);
    ay.set(0);
  };

  return (
    <section id="top" className="relative min-h-screen pt-32 pb-24 overflow-hidden">
      {/* Toned-down dot pattern for subtle texture */}
      <DotPattern className="absolute inset-0 -z-10 opacity-40">
        <div className="h-full w-full" />
      </DotPattern>
      {/* Soft mesh atmosphere — much dimmer so content stays primary */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 mesh-bg opacity-30 dark:opacity-40" />
      {/* Single calm accent halo, off to one side — visible in both themes */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-32 -right-32 h-[420px] w-[420px] rounded-full bg-primary/15 dark:bg-primary/20 blur-3xl"
      />
      {/* Faint grid for depth, masked to fade at edges */}
      <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 grid-bg opacity-25 dark:opacity-30" />

      <div className="container mx-auto px-6 max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.2 }}
          whileHover={reduce ? undefined : { y: -2, transition: { type: "spring", stiffness: 300, damping: 18 } }}
          className="group inline-flex items-center gap-2.5 mb-10 px-3.5 py-1.5 rounded-full border border-border bg-background/80 backdrop-blur-md soft-shadow relative overflow-hidden"
        >
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
          </span>
          <span className="relative text-xs sm:text-sm text-muted-foreground tracking-wide font-medium">
            {t("Available for new opportunities", "متاح لفرص جديدة")}
          </span>
          {/* Shimmer sweep on hover */}
          {!reduce && (
            <motion.span
              aria-hidden
              className="pointer-events-none absolute inset-0 -translate-x-full"
              style={{
                background:
                  "linear-gradient(110deg, transparent 30%, color-mix(in oklab, var(--primary) 18%, transparent) 50%, transparent 70%)",
              }}
              variants={{ hover: { x: ["−100%", "120%"] } }}
              animate="hover"
              transition={{ duration: 2.4, repeat: Infinity, repeatDelay: 1.6, ease: "easeInOut" }}
            />
          )}
        </motion.div>

        <motion.h1
          ref={headlineRef}
          style={
            reduce
              ? undefined
              : {
                  x: headlineX,
                  y: headlineY,
                  transformPerspective: 1200,
                }
          }
          className="font-display text-[clamp(2.8rem,9vw,8.5rem)] leading-[0.92] tracking-[-0.045em] will-change-transform"
        >
          {heroWords.map((word, wi) => {
            const isAccent = wi === 1;
            // For Arabic we MUST NOT split into characters — letters must
            // join. Detect Arabic and animate as a whole word instead.
            const isArabic = /[\u0600-\u06FF]/.test(word);
            const chars = isArabic ? [word] : Array.from(word);
            return (
              <span
                key={word}
                className={`block ${isArabic ? "leading-[1.4] py-1 tracking-normal" : "overflow-hidden"} ${isAccent ? "italic font-normal text-primary" : ""}`}
              >
                {chars.map((ch, ci) => (
                  <motion.span
                    key={`${wi}-${ci}`}
                    className="inline-block"
                    initial={
                      reduce
                        ? { opacity: 0 }
                        : { opacity: 0, y: "1.05em", rotate: -6 }
                    }
                    animate={
                      reduce
                        ? { opacity: 1 }
                        : { opacity: 1, y: 0, rotate: 0 }
                    }
                    transition={
                      reduce
                        ? { duration: 0.4, delay: 0.3 + wi * 0.08 }
                        : {
                            type: "spring",
                            stiffness: 260,
                            damping: 22,
                            mass: 0.7,
                            delay: 0.3 + wi * 0.14 + (isArabic ? 0 : ci * 0.025),
                          }
                    }
                    style={{ transformOrigin: "50% 100%" }}
                  >
                    {ch === " " ? "\u00A0" : ch}
                  </motion.span>
                ))}
              </span>
            );
          })}
        </motion.h1>

        <div className="mt-14 flex flex-col lg:flex-row lg:items-end lg:justify-between gap-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.7 }}
            className="max-w-lg"
          >
            <p className="text-base sm:text-lg text-foreground/75 leading-relaxed">
              {t("Hi — I'm ", "مرحباً — أنا ")}
              <span className="text-foreground font-semibold">{p.name}</span>
              {t(", ", "، ")}
              {loc.bio}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/" hash="contact" className="inline-block">
                <MagneticButton>
                  <Mail className="h-4 w-4" />
                  {t("Get in touch", "تواصل معي")}
                </MagneticButton>
              </Link>
              <MagneticButton href={`https://${p.github}`} variant="ghost">
                <Github className="h-4 w-4" />
                {t("GitHub", "جيت‌هاب")}
              </MagneticButton>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ type: "spring", stiffness: 110, damping: 18, mass: 0.9, delay: 0.6 }}
            className="relative"
            style={{ perspective: 1000 }}
          >
            <motion.div
              ref={avatarRef}
              data-cursor="view"
              data-cursor-label={p.name}
              onPointerMove={handleAvatarMove}
              onPointerLeave={handleAvatarLeave}
              style={
                reduce
                  ? undefined
                  : {
                      rotateX: avatarRotX,
                      rotateY: avatarRotY,
                      transformPerspective: 800,
                      transformStyle: "preserve-3d",
                    }
              }
              className="relative h-36 w-36 sm:h-44 sm:w-44 rounded-full overflow-hidden ring-2 ring-border animate-float-slow bg-background isolate z-10 will-change-transform"
            >
              <img
                src={faresImg}
                alt={p.name}
                className="h-full w-full object-cover opacity-100"
                draggable={false}
              />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ type: "spring", stiffness: 200, damping: 18, delay: 1.0 }}
              whileHover={reduce ? undefined : { y: -2, scale: 1.04 }}
              className="absolute -bottom-2 -right-2 bg-foreground text-background text-xs px-3 py-1.5 rounded-full font-medium tracking-wide soft-shadow z-20"
            >
              {loc.location}
            </motion.div>
          </motion.div>
        </div>

        {/* Bottom strip — credibility row */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.4 }}
          className="mt-20 pt-8 border-t border-border/40 flex items-center justify-between gap-6 flex-wrap"
        >
          <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-muted-foreground">
            <ArrowDown className="h-3.5 w-3.5 animate-bounce" />
            {t("Scroll to explore", "مرر للاستكشاف")}
          </div>
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span className="tracking-wide">
              {t("Engineering · Systems · Product", "هندسة · أنظمة · منتج")}
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
