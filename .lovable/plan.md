## Goal

Three coordinated fixes:
1. **Animated/decorative backgrounds work in both light AND dark themes** (currently several disappear in one mode).
2. **White surfaces (cards/menus on light theme) get a subtle indigo brand shadow** so they read as elevated and on-brand.
3. **Cards and menus across the site share one refined, official color treatment** (consistent surface + hairline + shadow scale).

---

## 1) Fix theme-dependent decorative backgrounds

These elements use hard-coded colors or opacities tuned for one theme only:

| File | Issue | Fix |
|---|---|---|
| `src/components/Patterns.tsx` — `ChevronPattern`, `DotPattern` | Hard-coded blue (`%231D4ED8`, `oklch(0.55 0.22 255)`) — readable on light, almost invisible on dark indigo bg | Switch stroke/fill to `currentColor` and let `color: var(--primary)` flow from CSS, **or** render two SVG layers gated by `dark:` opacity. Bump `dark:opacity-[0.22]` to ensure parity. |
| `src/components/KitsysFX.tsx` — arrow strip | SVG stroke hard-coded `%231D4ED8` (washed out on dark indigo) | Use `currentColor` SVG and set wrapper `text-primary` so it inherits the theme primary in both modes. |
| `src/routes/comments.tsx` — blobs | Pastel `oklch(0.85 0.1 240)` and `oklch(0.78 0.12 270)` — bright on light, muddy on dark | Replace with `var(--primary)` / `var(--primary-glow)` via `color-mix` so both themes get a tinted, visible glow (same approach already used in `ContactSection`). |
| `src/components/Hero.tsx` — mesh + grid | Opacities OK, but the soft halo `bg-primary/[0.07]` is barely visible on light | Bump light-mode opacity (`bg-primary/15`) so the accent reads in both themes. |
| `src/components/PageEndCircle.tsx` | Already inverse per theme — no change | — |

All decorative layers will be re-tuned to use **theme tokens (`--primary`, `--primary-glow`, `currentColor`)** instead of hex/fixed oklch, so they automatically adapt.

---

## 2) Brand-tinted shadow on white surfaces

Add a new utility in `src/styles.css`:

```css
.brand-shadow {
  box-shadow:
    0 1px 0 0 color-mix(in oklab, var(--primary) 8%, transparent) inset,
    0 10px 30px -12px color-mix(in oklab, var(--primary) 22%, transparent),
    0 2px 8px -3px color-mix(in oklab, var(--primary) 14%, transparent);
}
.dark .brand-shadow {
  /* On dark cards, shadow becomes a soft primary glow + crisp hairline */
  box-shadow:
    0 0 0 1px color-mix(in oklab, var(--primary) 18%, transparent),
    0 18px 50px -20px color-mix(in oklab, var(--primary) 35%, transparent);
}
```

Apply `.brand-shadow` to:
- All white card surfaces: `Comments` cards + form, `ProjectsSection` cards, `AboutSection` stats grid, `ExperienceSection` cards, `AchievementsSection` cards, `SkillsSection` group containers.
- Menus on light: `Navbar` pill, `ThemeLangToggle`, `SettingsDrawer` panel.

This replaces ad-hoc `soft-shadow` (which is generic) with a brand-aware shadow that makes white surfaces feel like part of the indigo identity.

---

## 3) Unified, professional card + menu color system

Currently surfaces mix: `bg-card`, `bg-background/70`, `bg-secondary`, raw `bg-white`. Border tokens mix `border-border` and `border-border/60`. Result: each section looks slightly different.

**Standardize on two tiers** using existing tokens (`--surface-1`, `--surface-2`, `--hairline`):

- **Card (resting)**: `bg-[var(--surface-1)] border border-[var(--hairline)] brand-shadow`
- **Card (hover)**: lift to `bg-[var(--surface-2)]` + slight border tint toward primary
- **Menu pill / floating**: `bg-[var(--surface-1)]/85 backdrop-blur-xl border border-[var(--hairline)] brand-shadow`

Files touched:
- `src/components/Navbar.tsx` — replace `bg-background/85` + `border-border/60` with the unified menu pill classes.
- `src/components/ThemeLangToggle.tsx` — same treatment for the toggle pills.
- `src/components/cms/SettingsDrawer.tsx` — drawer panel uses unified surface + brand shadow.
- `src/components/Comments.tsx` — form + comment cards adopt the unified card treatment.
- `src/components/ProjectsSection.tsx` — project cards.
- `src/components/AboutSection.tsx` — stats grid tiles.
- `src/components/ExperienceSection.tsx`, `AchievementsSection.tsx`, `SkillsSection.tsx` — same card treatment.

The hairline is already a slightly-cool token in light and a 8% white in dark, so borders read consistently in both modes.

---

## What this delivers

- Every animated/decorative layer renders with comparable presence in **light and dark**.
- White cards/menus gain a subtle indigo halo — they look intentional and branded, no more flat-on-flat.
- Cards and menus across all sections share one surface + border + shadow language, giving the site an official, cohesive feel.
- Zero new dependencies; all changes use existing CSS tokens (`--primary`, `--surface-*`, `--hairline`) so future theme tweaks propagate automatically.