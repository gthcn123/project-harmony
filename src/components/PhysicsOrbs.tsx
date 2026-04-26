import { useEffect, useRef } from "react";

type Orb = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  hue: number;
  alpha: number;
  pulse: number;
};

/**
 * PhysicsOrbs — soft floating gradient orbs with edge-bouncing physics,
 * mouse repulsion, gentle pulsation, and additive blending. Designed as a
 * decorative backdrop for a section. Pure canvas, rAF-throttled, respects
 * prefers-reduced-motion. No DOM cost beyond a single <canvas>.
 */
export function PhysicsOrbs({
  count = 9,
  className = "",
}: {
  count?: number;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rafRef = useRef<number>(0);
  const orbsRef = useRef<Orb[]>([]);
  const mouseRef = useRef<{ x: number; y: number; active: boolean }>({
    x: -9999,
    y: -9999,
    active: false,
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let w = 0;
    let h = 0;

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const seed = () => {
      const orbs: Orb[] = [];
      // Hues anchored around primary blue, with a few warm accents.
      const palette = [240, 250, 260, 230, 245, 255];
      for (let i = 0; i < count; i++) {
        const r = 60 + Math.random() * 130;
        orbs.push({
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.35,
          vy: (Math.random() - 0.5) * 0.35,
          r,
          hue: palette[i % palette.length],
          alpha: 0.18 + Math.random() * 0.18,
          pulse: Math.random() * Math.PI * 2,
        });
      }
      orbsRef.current = orbs;
    };

    resize();
    seed();

    const onResize = () => {
      resize();
      seed();
    };
    window.addEventListener("resize", onResize);

    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseRef.current.x = e.clientX - rect.left;
      mouseRef.current.y = e.clientY - rect.top;
      mouseRef.current.active =
        mouseRef.current.x >= 0 &&
        mouseRef.current.x <= w &&
        mouseRef.current.y >= 0 &&
        mouseRef.current.y <= h;
    };
    const onLeave = () => {
      mouseRef.current.active = false;
    };
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerleave", onLeave);

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(50, now - last) / 16.67; // normalize to ~60fps frames
      last = now;

      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";

      const orbs = orbsRef.current;
      const m = mouseRef.current;

      for (let i = 0; i < orbs.length; i++) {
        const o = orbs[i];

        if (!reduce) {
          // Mouse repulsion — soft inverse-square push.
          if (m.active) {
            const dx = o.x - m.x;
            const dy = o.y - m.y;
            const d2 = dx * dx + dy * dy;
            const reach = 240;
            if (d2 < reach * reach && d2 > 1) {
              const d = Math.sqrt(d2);
              const force = (1 - d / reach) * 0.6;
              o.vx += (dx / d) * force;
              o.vy += (dy / d) * force;
            }
          }

          // Soft orb-orb separation — keeps the field breathing, not clumpy.
          for (let j = i + 1; j < orbs.length; j++) {
            const b = orbs[j];
            const dx = b.x - o.x;
            const dy = b.y - o.y;
            const minD = (o.r + b.r) * 0.55;
            const d2 = dx * dx + dy * dy;
            if (d2 < minD * minD && d2 > 1) {
              const d = Math.sqrt(d2);
              const overlap = (minD - d) / minD;
              const fx = (dx / d) * overlap * 0.08;
              const fy = (dy / d) * overlap * 0.08;
              o.vx -= fx;
              o.vy -= fy;
              b.vx += fx;
              b.vy += fy;
            }
          }

          // Velocity damping + cap to keep motion serene.
          o.vx *= 0.985;
          o.vy *= 0.985;
          const speed = Math.hypot(o.vx, o.vy);
          const maxV = 1.4;
          if (speed > maxV) {
            o.vx = (o.vx / speed) * maxV;
            o.vy = (o.vy / speed) * maxV;
          }

          o.x += o.vx * dt;
          o.y += o.vy * dt;
          o.pulse += 0.012 * dt;

          // Wrap softly across edges with a margin.
          const margin = o.r;
          if (o.x < -margin) o.x = w + margin;
          if (o.x > w + margin) o.x = -margin;
          if (o.y < -margin) o.y = h + margin;
          if (o.y > h + margin) o.y = -margin;
        }

        const pulse = 1 + Math.sin(o.pulse) * 0.08;
        const r = o.r * pulse;
        const grad = ctx.createRadialGradient(o.x, o.y, 0, o.x, o.y, r);
        const inner = `oklch(0.72 0.18 ${o.hue} / ${o.alpha})`;
        const mid = `oklch(0.6 0.16 ${o.hue} / ${o.alpha * 0.45})`;
        const outer = `oklch(0.55 0.14 ${o.hue} / 0)`;
        grad.addColorStop(0, inner);
        grad.addColorStop(0.45, mid);
        grad.addColorStop(1, outer);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(o.x, o.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.globalCompositeOperation = "source-over";
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerleave", onLeave);
    };
  }, [count]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className={`pointer-events-none absolute inset-0 h-full w-full ${className}`}
    />
  );
}
