import { Reveal } from "./Reveal";
import { MagneticButton } from "./MagneticButton";
import { Mail, MessageCircle, Github, Linkedin, MapPin } from "lucide-react";
import { useSiteData } from "./SiteDataProvider";
import { useLang } from "./LanguageProvider";

import { PageEndCircle } from "./PageEndCircle";
import { SettingsDrawer } from "./cms/SettingsDrawer";

export function ContactSection() {
  const { data } = useSiteData();
  const { lang, t } = useLang();
  const p = data.personal;
  const loc = lang === "ar" ? p.ar : p.en;
  return (
    <section id="contact" className="pt-24 sm:pt-32 pb-6 sm:pb-8 relative overflow-hidden">
      <div className="pointer-events-none absolute -top-40 left-1/4 h-[500px] w-[500px] rounded-full opacity-30 blur-3xl animate-blob"
        style={{ background: "color-mix(in oklab, var(--primary) 70%, transparent)" }} />
      <div className="pointer-events-none absolute bottom-0 right-0 h-[400px] w-[400px] rounded-full opacity-25 blur-3xl animate-blob"
        style={{ background: "color-mix(in oklab, var(--primary-glow) 60%, transparent)", animationDelay: "5s" }} />

      {/* Section-top illuminating disc — descends behind the heading */}
      <PageEndCircle />

      <div className="container mx-auto section-px max-w-5xl relative text-center">
        <Reveal>
          <p className="relative z-10 text-xs uppercase tracking-[0.25em] opacity-55 mb-6">
            / 06 — {t("Let's talk", "لنتحدث")}
          </p>
          <h2 className="relative z-10 font-display text-6xl sm:text-8xl lg:text-9xl tracking-[-0.045em] leading-[0.88] mix-blend-difference">
            {t("Got an idea?", "لديك فكرة؟")}
            <br />
            <span className="italic" style={{ color: "color-mix(in oklab, var(--primary) 70%, currentColor)" }}>
              {t("Let's build it.", "لنبنها معاً.")}
            </span>
          </h2>
        </Reveal>

        <Reveal delay={0.2}>
          <p className="mt-10 text-lg opacity-75 max-w-xl mx-auto">
            {t(
              "Open to freelance projects, collaborations, and full-time roles. I usually reply within a day.",
              "متاح لمشاريع العمل الحر والتعاون والوظائف بدوام كامل. عادةً ما أرد خلال يوم.",
            )}
          </p>
        </Reveal>

        <Reveal delay={0.3}>
          <div className="mt-12 flex flex-wrap justify-center gap-3 relative z-10">
            <MagneticButton href={`mailto:${p.email}`}>
              <Mail className="h-4 w-4" /> {p.email}
            </MagneticButton>
            <MagneticButton
              href={`https://wa.me/${p.whatsapp}`}
              variant="ghost"
            >
              <MessageCircle className="h-4 w-4" /> {t("WhatsApp", "واتساب")}
            </MagneticButton>
          </div>
        </Reveal>

        <Reveal delay={0.4}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-4 text-sm">
            <a href={`https://${p.github}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 opacity-65 hover:opacity-100 hover:text-primary transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background rounded-lg px-2 py-1">
              <Github className="h-4 w-4" /> {p.github}
            </a>
            <a href={`https://${p.linkedin}`} target="_blank" rel="noreferrer" className="flex items-center gap-2 opacity-65 hover:opacity-100 hover:text-primary transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2 focus:ring-offset-background rounded-lg px-2 py-1">
              <Linkedin className="h-4 w-4" /> LinkedIn
            </a>
            <span className="flex items-center gap-2 opacity-65">
              <MapPin className="h-4 w-4" /> {loc.location}
            </span>
          </div>
        </Reveal>
      </div>

      <div className="container mx-auto px-6 max-w-7xl mt-8 relative">
        <div
          className="flex flex-wrap gap-4 justify-between items-center text-xs border-t pt-4"
          style={{ borderColor: "color-mix(in oklab, currentColor 12%, transparent)" }}
        >
          <span className="opacity-60">© {new Date().getFullYear()} {p.name}</span>
          <span className="opacity-60">{t("Built with care · Sana'a, YE", "صُنع بعناية · صنعاء، اليمن")}</span>
          {/* Admin entry — quiet, professional placement on the footer line.
              Drawer handles its own auth; nothing leaks for non-admins. */}
          <SettingsDrawer />
        </div>
      </div>
    </section>
  );
}
