import { useEffect, useState } from "react";
import { motion, LayoutGroup, AnimatePresence } from "framer-motion";
import { Link, useLocation } from "@tanstack/react-router";
import { Home, MessageSquare, Mail, Moon, Sun, Languages as LangIcon } from "lucide-react";
import { useLang } from "./LanguageProvider";
import { useTheme } from "./ThemeProvider";
import { useSiteData } from "./SiteDataProvider";

/**
 * Navbar — vertical, icon-only rail anchored to the left edge of the viewport.
 *
 * Replaces the previous floating bottom pill. The rail is intentionally
 * minimal: tightly stacked icon buttons, a sliding active indicator, and
 * a tooltip flyout on hover so the icons stay legible without text labels.
 * On RTL the rail mirrors to the right edge.
 */
export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const loc = useLocation();
  const { t, lang, toggle: toggleLang } = useLang();
  const { theme, toggle: toggleTheme } = useTheme();
  const { data } = useSiteData();
  const nav = data.navigation;
  const showComments = nav?.showComments !== false;
  const contactLabel = lang === "ar"
    ? nav?.contactLabelAr || "تواصل"
    : nav?.contactLabelEn || "Contact";
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const onComments = loc.pathname === "/comments";
  const onHome = loc.pathname === "/";

  type Item = {
    key: string;
    icon: React.ComponentType<{ className?: string }>;
    label: string;
    onClick?: () => void;
    to?: string;
    hash?: string;
    active?: boolean;
    accent?: boolean;
  };

  const items: Item[] = [
    {
      key: "home",
      icon: Home,
      label: t("Home", "الرئيسية"),
      to: "/",
      active: onHome,
    },
    ...(showComments
      ? [
          {
            key: "comments",
            icon: MessageSquare,
            label: t("Comments", "التعليقات"),
            to: "/comments",
            active: onComments,
          } as Item,
        ]
      : []),
    {
      key: "contact",
      icon: Mail,
      label: contactLabel,
      to: "/",
      hash: "contact",
      accent: true,
    },
  ];

  return (
    <motion.aside
      initial={{ x: lang === "ar" ? -60 : 60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.15 }}
      style={{
        // Sit safely inside notches; keep vertically centered
        paddingTop: "env(safe-area-inset-top, 0px)",
        paddingBottom: "env(safe-area-inset-bottom, 0px)",
      }}
      className="fixed top-1/2 -translate-y-1/2 z-50 right-2 sm:right-3 rtl:right-auto rtl:left-2 rtl:sm:left-3 pointer-events-none [&>*]:pointer-events-auto"
      aria-label="Primary"
    >
      <LayoutGroup id="navbar-rail">
        <nav
          className={`flex flex-col items-center gap-1 rounded-full px-1 py-1.5 backdrop-blur-xl border transition-all ${
            scrolled
              ? "bg-[var(--surface-1)]/90 border-[var(--hairline)] shadow-md"
              : "bg-[var(--surface-1)]/75 border-[var(--hairline)] shadow-sm"
          }`}
        >
          {/* Brand mark — compact monogram */}
          <Link
            to="/"
            aria-label="Fares — Home"
            className="relative grid place-items-center h-7 w-7 rounded-full font-display text-[11px] tracking-tight text-foreground hover:bg-secondary transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
          >
            F.
          </Link>
          <span className="my-0.5 h-px w-4 bg-[var(--hairline)]" />

          {items.map((it) => (
            <RailItem key={it.key} item={it} rtl={lang === "ar"} />
          ))}

          <span className="my-0.5 h-px w-4 bg-[var(--hairline)]" />

          {/* Theme toggle */}
          <button
            type="button"
            onClick={(e) => {
              const rect = (e.currentTarget as HTMLButtonElement).getBoundingClientRect();
              toggleTheme({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 });
            }}
            aria-label={t("Toggle theme", "تبديل السمة")}
            className="group relative grid place-items-center h-7 w-7 rounded-full text-foreground/75 hover:text-foreground hover:bg-secondary transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
          >
            <AnimatePresence mode="wait" initial={false}>
              {theme === "light" ? (
                <motion.span
                  key="moon"
                  initial={{ rotate: -90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: 90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 grid place-items-center"
                >
                  <Moon className="h-3.5 w-3.5" />
                </motion.span>
              ) : (
                <motion.span
                  key="sun"
                  initial={{ rotate: 90, opacity: 0, scale: 0.6 }}
                  animate={{ rotate: 0, opacity: 1, scale: 1 }}
                  exit={{ rotate: -90, opacity: 0, scale: 0.6 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0 grid place-items-center"
                >
                  <Sun className="h-3.5 w-3.5" />
                </motion.span>
              )}
            </AnimatePresence>
            <Tooltip rtl={lang === "ar"}>{t("Theme", "السمة")}</Tooltip>
          </button>

          {/* Language toggle */}
          <button
            type="button"
            onClick={toggleLang}
            aria-label={t("Toggle language", "تبديل اللغة")}
            className="group relative grid place-items-center h-7 w-7 rounded-full text-foreground/75 hover:text-foreground hover:bg-secondary transition-colors focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background"
          >
            <span className="font-display text-[11px] tracking-wider tabular-nums">
              {lang === "ar" ? "EN" : "ع"}
            </span>
            <Tooltip rtl={lang === "ar"}>{t("Language", "اللغة")}</Tooltip>
          </button>
        </nav>
      </LayoutGroup>
    </motion.aside>
  );
}

function RailItem({ item, rtl }: { item: any; rtl: boolean }) {
  const Icon = item.icon;
  const inner = (
    <>
      {item.active && (
        <motion.span
          layoutId="rail-active"
          className="absolute inset-0 rounded-full bg-secondary"
          transition={{ type: "spring", stiffness: 380, damping: 32, mass: 0.7 }}
        />
      )}
      {item.accent && (
        <span
          aria-hidden
          className="absolute inset-0 rounded-full bg-foreground"
        />
      )}
      <Icon
        className={`relative h-3.5 w-3.5 ${
          item.accent ? "text-background" : item.active ? "text-foreground" : "text-foreground/75 group-hover:text-foreground"
        }`}
      />
      <Tooltip rtl={rtl}>{item.label}</Tooltip>
    </>
  );
  const cls =
    "group relative grid place-items-center h-7 w-7 rounded-full transition-colors hover:bg-secondary";
  if (item.to) {
    return (
      <Link
        to={item.to}
        hash={item.hash}
        aria-label={item.label}
        className={cls}
      >
        {inner}
      </Link>
    );
  }
  return (
    <button type="button" onClick={item.onClick} aria-label={item.label} className={cls}>
      {inner}
    </button>
  );
}

function Tooltip({ children, rtl }: { children: React.ReactNode; rtl: boolean }) {
  // The rail sits on the right edge for EN and left edge for AR, so the
  // tooltip always slides toward the inner (screen-center) side.
  // EN → tooltip to the left of the icon; AR → tooltip to the right.
  return (
    <span
      role="tooltip"
      className="pointer-events-none absolute top-1/2 -translate-y-1/2 whitespace-nowrap text-[11px] font-medium px-2.5 py-1 rounded-full bg-foreground text-background opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-all duration-200 brand-shadow-sm"
      style={{
        // Inner-edge placement: opposite to the rail's screen edge.
        left: rtl ? "100%" : "auto",
        right: rtl ? "auto" : "100%",
        marginLeft: rtl ? 10 : undefined,
        marginRight: rtl ? undefined : 10,
      }}
    >
      {children}
    </span>
  );
}
