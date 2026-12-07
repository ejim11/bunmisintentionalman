"use client";

import { useEffect, useRef } from "react";

const COLORS = ["#e8a87c", "#f6efe6", "#d97a7a", "#f2c94c", "#ffffff"];

export function Confetti({ colors = COLORS }: { colors?: string[] }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = window.devicePixelRatio || 1;
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener("resize", resize);

    const pieces = Array.from({ length: 160 }, () => ({
      x: Math.random() * w,
      y: -20 - Math.random() * h,
      size: 5 + Math.random() * 7,
      vy: 1.2 + Math.random() * 2.2,
      vx: -0.6 + Math.random() * 1.2,
      rot: Math.random() * Math.PI,
      vr: -0.08 + Math.random() * 0.16,
      color: colors[Math.floor(Math.random() * colors.length)],
      heart: Math.random() < 0.18,
    }));

    let frame = 0;
    let raf = 0;
    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      frame++;
      let alive = 0;
      for (const p of pieces) {
        p.y += p.vy;
        p.x += p.vx + Math.sin((frame + p.size * 10) / 30) * 0.4;
        p.rot += p.vr;
        // Recycle for the first few seconds, then let them fall away.
        if (p.y > h + 20 && frame < 360) {
          p.y = -20;
          p.x = Math.random() * w;
        }
        if (p.y <= h + 20) alive++;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        if (p.heart) {
          ctx.font = `${p.size * 2}px serif`;
          ctx.fillText("♥", 0, 0);
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        }
        ctx.restore();
      }
      if (alive > 0) raf = requestAnimationFrame(draw);
    };
    raf = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={ref}
      className="pointer-events-none fixed inset-0 z-20 h-full w-full"
    />
  );
}
