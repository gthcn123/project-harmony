import { useEffect, useRef } from "react";

/**
 * LanguagesPhysicsBackdrop — exclusive ambient physics layer used as the
 * background of the Languages section. It is purely decorative (aria-hidden,
 * pointer-events disabled) and replaces the previous dotted grid pattern.
 *
 * Visual model
 * ────────────
 * A small constellation of weighted "language orbs" floats on a calm,
 * curl-noise vector field. Orbs gently attract each other when close and
 * softly repel from the cursor, producing organic, never-repeating motion.
 * Thin connection threads draw between nearby orbs (Voronoi-ish web) and
 * fade with distance. Everything is rendered on a single canvas using
 * `--primary` derived hues so it stays on-brand in both themes.
 *
 * Performance
 * ───────────
 * - Uses devicePixelRatio-aware backing store, capped at 2.
 * - rAF loop with fixed substep; pauses when offscreen via IntersectionObserver.
 * - Respects prefers-reduced-motion (renders a static frame).
 */
export function LanguagesPhysicsBackdrop({
  className = "",
}: {
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const reduce =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;

    /** Read brand hue from CSS so colors track the theme. */
    const readHue = () => {
      const v = getComputedStyle(document.documentElement)
        .getPropertyValue("--primary-hue")
        .trim();
      const n = parseFloat(v);
      return Number.isFinite(n) ? n : 255;
    };

    let baseHue = readHue();

    type Orb = {
      x: number;
      y: number;
      vx: number;
      vy: number;
      r: number;
      hueOffset: number;
      phase: number;
      speed: number;
    };

    const orbs: Orb[] = [];

    const seed = () => {
      orbs.length = 0;
      // Density scales with area but is capped — this stays cheap on mobile.
      const area = width * height;
      const target = Math.max(
        14,
        Math.min(28, Math.round(area / 42000)),
      );
      for (let i = 0; i < target; i++) {
        const r = 14 + Math.random() * 38;
        orbs.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.18,
          vy: (Math.random() - 0.5) * 0.18,
          r,
          hueOffset: (Math.random() - 0.5) * 110,
          phase: Math.random() * Math.PI * 2,
          speed: 0.4 + Math.random() * 0.7,
        });
      }
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      seed();
    };

    // Pointer state — repels nearby orbs.
    const pointer = { x: -9999, y: -9999, active: false };
    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    };
    const onLeave = () => {
      pointer.active = false;
      pointer.x = -9999;
      pointer.y = -9999;
    };
    // Listen on the parent section so the cursor is detected even though
    // the canvas itself is pointer-events: none.
    const host = canvas.parentElement ?? canvas;
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    // Pause when offscreen for battery / CPU friendliness.
    let visible = true;
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible = e.isIntersecting;
      },
      { threshold: 0.01 },
    );
    io.observe(canvas);

    // Periodically refresh hue so live theme switches stay in sync.
    const hueTimer = window.setInterval(() => {
      baseHue = readHue();
    }, 1000);

    /** Smooth, low-cost pseudo curl-noise field. */
    const field = (x: number, y: number, t: number) => {
      const s = 0.0022;
      const a =
        Math.sin(x * s + t * 0.3) +
        Math.cos(y * s * 1.3 - t * 0.27) +
        Math.sin((x + y) * s * 0.8 + t * 0.21);
      const b =
        Math.cos(y * s - t * 0.31) +
        Math.sin(x * s * 1.1 + t * 0.24) +
        Math.cos((x - y) * s * 0.7 - t * 0.19);
      return { fx: a * 0.07, fy: b * 0.07 };
    };

    let raf = 0;
    let last = performance.now();

    const step = (now: number) => {
      raf = requestAnimationFrame(step);
      if (!visible) {
        last = now;
        return;
      }
      const dt = Math.min(40, now - last);
      last = now;
      const t = now * 0.001;

      // Clear with full transparency — the section background shows through.
      ctx.clearRect(0, 0, width, height);

      // ── Update ──
      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];
        // Curl-noise drift
        const f = field(o.x, o.y, t);
        o.vx += f.fx * o.speed * 0.02 * (dt / 16);
        o.vy += f.fy * o.speed * 0.02 * (dt / 16);

        // Pointer repulsion (soft, falls off with distance²)
        if (pointer.active) {
          const dx = o.x - pointer.x;
          const dy = o.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          const range = 180;
          if (d2 < range * range && d2 > 0.01) {
            const d = Math.sqrt(d2);
            const force = (1 - d / range) * 0.9;
            o.vx += (dx / d) * force * (dt / 16);
            o.vy += (dy / d) * force * (dt / 16);
          }
        }

        // Mild centering so orbs never escape the viewport.
        o.vx += (width / 2 - o.x) * 0.000004 * dt;
        o.vy += (height / 2 - o.y) * 0.000004 * dt;

        // Velocity damping → keeps motion serene.
        o.vx *= 0.985;
        o.vy *= 0.985;

        // Cap speed
        const sp = Math.hypot(o.vx, o.vy);
        const maxSp = 0.9;
        if (sp > maxSp) {
          o.vx = (o.vx / sp) * maxSp;
          o.vy = (o.vy / sp) * maxSp;
        }

        o.x += o.vx * (dt / 16) * 1.2;
        o.y += o.vy * (dt / 16) * 1.2;

        // Soft wrap-around at edges (toroidal) for endless calm motion.
        const pad = o.r + 20;
        if (o.x < -pad) o.x = width + pad;
        if (o.x > width + pad) o.x = -pad;
        if (o.y < -pad) o.y = height + pad;
        if (o.y > height + pad) o.y = -pad;

        o.phase += dt * 0.001 * o.speed;
      }

      // ── Render: connection threads first, orbs on top ──
      ctx.lineWidth = 1;
      for (let i = 0; i < orbs.length; i++) {
        const a = orbs[i];
        for (let j = i + 1; j < orbs.length; j++) {
          const b = orbs[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const d = Math.hypot(dx, dy);
          const link = 170;
          if (d < link) {
            const alpha = (1 - d / link) * 0.18;
            ctx.strokeStyle = `oklch(0.7 0.12 ${baseHue} / ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      for (const o of orbs) {
        const breath = 0.85 + Math.sin(o.phase) * 0.15;
        const r = o.r * breath;
        const hue = baseHue + o.hueOffset;
        // Soft radial gradient — gives the orb a "lit from within" look.
        const g = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, r);
        g.addColorStop(0, `oklch(0.78 0.18 ${hue} / 0.55)`);
        g.addColorStop(0.55, `oklch(0.7 0.16 ${hue} / 0.18)`);
        g.addColorStop(1, `oklch(0.7 0.16 ${hue} / 0)`);
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(o.x, o.y, r, 0, Math.PI * 2);
        ctx.fill();

        // Crisp inner core dot for definition.
        ctx.fillStyle = `oklch(0.92 0.08 ${hue} / 0.85)`;
        ctx.beginPath();
        ctx.arc(o.x, o.y, Math.max(1.2, r * 0.07), 0, Math.PI * 2);
        ctx.fill();
      }

      if (reduce) {
        // In reduced-motion mode, render only a single frame and stop.
        cancelAnimationFrame(raf);
      }
    };

    raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.clearInterval(hueTimer);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
