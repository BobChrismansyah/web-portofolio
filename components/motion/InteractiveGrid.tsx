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
    const syncTheme = () => {
      accent = read("--accent") || accent;
      dot = read("--grid-dot") || dot;
    };
    let raf = 0, visible = true, w = 0, h = 0;
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width; h = r.height;
      canvas.width = Math.floor(w * dpr); canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    const draw = () => {
      raf = requestAnimationFrame(draw);
      if (!visible || document.hidden) return;
      ctx.clearRect(0, 0, w, h);
      const r = canvas.getBoundingClientRect();
      const px = cursorX.get() - r.left, py = cursorY.get() - r.top;
      const glow = ctx.createRadialGradient(px, py, 0, px, py, 300);
      glow.addColorStop(0, accent);
      glow.addColorStop(1, "transparent");
      ctx.globalAlpha = 0.08;
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, w, h);
      ctx.globalAlpha = 1;
      for (let x = 14; x < w; x += 28) for (let y = 14; y < h; y += 28) {
        const dx = x - px, dy = y - py, d = Math.hypot(dx, dy);
        const near = d < 150;
        const push = near ? (1 - d / 150) * 22 : 0;
        ctx.beginPath();
        ctx.arc(x + (d ? dx / d : 0) * push, y + (d ? dy / d : 0) * push, near ? 2 : 1.2, 0, Math.PI * 2);
        ctx.fillStyle = near ? accent : dot;
        ctx.fill();
      }
    };
    resize(); window.addEventListener("resize", resize); io.observe(canvas);
    window.addEventListener("themechange", syncTheme);
    raf = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(raf); io.disconnect(); window.removeEventListener("resize", resize); window.removeEventListener("themechange", syncTheme); };
  }, [reduce]);
  if (reduce) return null;
  return <canvas ref={canvasRef} aria-hidden className="pointer-events-none absolute inset-0 h-full w-full" />;
}
