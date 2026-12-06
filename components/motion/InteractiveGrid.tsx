"use client";
import { useEffect, useRef } from "react";
import { cursorX, cursorY } from "@/lib/pointer";
import { useReducedMotion } from "@/lib/useReducedMotion";

export function InteractiveGrid() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduce = useReducedMotion();
  useEffect(() => {
    if (reduce) return;
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d")!;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const root = document.documentElement;
    const read = (name: string) => getComputedStyle(root).getPropertyValue(name).trim();
    let accent = read("--accent") || "#00ff99";
    let dot = read("--grid-dot") || "rgba(255,255,255,.16)";
    let raf = 0, visible = false, w = 0, h = 0, top = 0, left = 0;

    const draw = () => {
      raf = 0;
      if (!visible || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      const px = cursorX.get() - left;
      const py = cursorY.get() - (top - window.scrollY);
      const glow = ctx.createRadialGradient(px, py, 0, px, py, 300);
      glow.addColorStop(0, accent);
      glow.addColorStop(1, "transparent");
      // The gradient is already transparent past 300px; clipping skips the other pixels instead of tinting the whole hero.
      ctx.save();
      ctx.beginPath();
      ctx.arc(px, py, 300, 0, Math.PI * 2);
      ctx.clip();
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = glow;
      ctx.fillRect(px - 300, py - 300, 600, 600);
      ctx.restore();

      ctx.beginPath();
      for (let x = 14; x < w; x += 28) for (let y = 14; y < h; y += 28) {
        const dx = x - px, dy = y - py;
        if (Math.hypot(dx, dy) < 150) continue;
        ctx.moveTo(x + 1.2, y);
        ctx.arc(x, y, 1.2, 0, Math.PI * 2);
      }
      ctx.fillStyle = dot;
      ctx.fill();

      ctx.beginPath();
      for (let x = 14; x < w; x += 28) for (let y = 14; y < h; y += 28) {
        const dx = x - px, dy = y - py, d = Math.hypot(dx, dy);
        if (d >= 150) continue;
        const push = (1 - d / 150) * 22;
        const nx = x + (d ? dx / d : 0) * push;
        const ny = y + (d ? dy / d : 0) * push;
        ctx.moveTo(nx + 2, ny);
        ctx.arc(nx, ny, 2, 0, Math.PI * 2);
      }
      ctx.fillStyle = accent;
      ctx.fill();
    };
    const schedule = () => {
      if (raf || !visible || document.hidden) return;
      raf = requestAnimationFrame(draw);
    };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      top = r.top + window.scrollY; left = r.left;
      canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      schedule();
    };
    const syncTheme = () => {
      accent = read("--accent") || accent;
      dot = read("--grid-dot") || dot;
      schedule();
    };
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) schedule();
      else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    });
    const onVisibility = () => {
      if (document.hidden) {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
      } else schedule();
    };

    io.observe(canvas);
    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("scroll", schedule, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("themechange", syncTheme);
    const offX = cursorX.on("change", schedule);
    const offY = cursorY.on("change", schedule);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      io.disconnect();
      offX();
      offY();
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", schedule);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("themechange", syncTheme);
    };
  }, [reduce]);
  if (reduce) return null;
  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
