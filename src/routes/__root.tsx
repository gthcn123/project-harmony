import { Outlet, Link, createRootRoute, HeadContent, Scripts, useLocation } from "@tanstack/react-router";
import { AnimatePresence, motion } from "framer-motion";

import appCss from "../styles.css?url";
import { Toaster } from "@/components/ui/sonner";
import { ThemeProvider } from "@/components/ThemeProvider";
import { LanguageProvider } from "@/components/LanguageProvider";
import { SiteDataProvider } from "@/components/SiteDataProvider";
import { useEffect, useState } from "react";
import { PageBoot } from "@/components/PageBoot";
import { KitsysArrowField } from "@/components/KitsysArrowField";
import { Navbar } from "@/components/Navbar";
import { SettingsDrawer } from "@/components/cms/SettingsDrawer";

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-7xl font-bold text-foreground">404</h1>
        <h2 className="mt-4 text-xl font-semibold text-foreground">Page not found</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          The page you're looking for doesn't exist or has been moved.
        </p>
        <div className="mt-6">
          <Link
            to="/"
            className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "fares-cv" },
      { name: "description", content: "Dynamic CV Studio is an interactive, customizable resume builder with physics-based animations." },
      { name: "author", content: "Lovable" },
      { property: "og:title", content: "fares-cv" },
      { property: "og:description", content: "Dynamic CV Studio is an interactive, customizable resume builder with physics-based animations." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
      { name: "twitter:site", content: "@Lovable" },
      { name: "twitter:title", content: "fares-cv" },
      { name: "twitter:description", content: "Dynamic CV Studio is an interactive, customizable resume builder with physics-based animations." },
      { property: "og:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/dc3988b1-056f-4fc7-ae06-e8536262535c" },
      { name: "twitter:image", content: "https://storage.googleapis.com/gpt-engineer-file-uploads/attachments/og-images/dc3988b1-056f-4fc7-ae06-e8536262535c" },
    ],
    links: [
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,500;12..96,600;12..96,700&family=Inter:wght@300;400;500;600;700&display=swap",
      },
      {
        rel: "stylesheet",
        href: appCss,
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
});

function RootShell({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <SiteDataProvider>
          <PageBoot />
          <HeroArrowBackdrop />
          <AnimatedOutlet />
          <Navbar />
          {/* Floating admin entry — sits in the top-right corner above
              all page content. The drawer itself handles authentication. */}
          <div
            className="fixed z-[60] top-3 right-3 sm:top-4 sm:right-4 rtl:right-auto rtl:left-3 rtl:sm:left-4"
            style={{ paddingTop: "env(safe-area-inset-top, 0px)" }}
          >
            <SettingsDrawer />
          </div>
          <Toaster position="bottom-right" />
        </SiteDataProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}


function AnimatedOutlet() {
  const loc = useLocation();
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={loc.pathname}
        initial={reduce ? { opacity: 0 } : { opacity: 0, y: 14, filter: "blur(6px)" }}
        animate={reduce ? { opacity: 1 } : { opacity: 1, y: 0, filter: "blur(0px)" }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, y: -10, filter: "blur(6px)" }}
        transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
        style={{ willChange: "transform, opacity, filter" }}
      >
        <Outlet />
      </motion.div>
    </AnimatePresence>
  );
}


function HeroArrowBackdrop() {
  const [opacity, setOpacity] = useState(1);
  useEffect(() => {
    const compute = () => {
      const hero = document.getElementById("top");
      const heroH = hero?.offsetHeight ?? window.innerHeight;
      const y = window.scrollY;
      const start = heroH * 0.35;
      const end = heroH * 0.85;
      let o = 1;
      if (y >= end) o = 0;
      else if (y > start) o = 1 - (y - start) / (end - start);
      setOpacity(o);
    };
    compute();
    window.addEventListener("scroll", compute, { passive: true });
    window.addEventListener("resize", compute);
    return () => {
      window.removeEventListener("scroll", compute);
      window.removeEventListener("resize", compute);
    };
  }, []);
  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-0 -z-10 transition-opacity duration-300"
      style={{ opacity: opacity * 0.55 }}
    >
      <KitsysArrowField mode="fixed" className="chevron-canvas" />
    </div>
  );
}
