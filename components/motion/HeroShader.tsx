"use client";
import { useEffect, useRef } from "react";
import { cursorX, cursorY } from "@/lib/pointer";
import { useReducedMotion } from "@/lib/useReducedMotion";

/**
 * Soft flowing "aurora" behind the hero (WebGL via OGL, loaded lazily). It drifts on its own and bends toward the
 * mouse or finger. Cheap on purpose: low resolution, 30fps on touch devices, paused when off-screen or the tab is hidden.
 * Colors come from the theme variables (--accent) and follow the dark/light switch. No WebGL / data-saver = nothing is drawn.
 */
const vertex = /* glsl */ `
attribute vec2 position; attribute vec2 uv; varying vec2 vUv;
void main() { vUv = uv; gl_Position = vec4(position, 0.0, 1.0); }`;

const fragment = /* glsl */ `
precision mediump float;
uniform float uTime; uniform vec2 uRes; uniform vec2 uPointer; uniform vec3 uAccent; uniform float uStrength;
varying vec2 vUv;
float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) { float v = 0.0, a = 0.5; for (int i = 0; i < 4; i++) { v += a * noise(p); p *= 2.0; a *= 0.5; } return v; }
void main() {
  vec2 asp = vec2(uRes.x / uRes.y, 1.0);
  vec2 p = (vUv - 0.5) * asp;
  float t = uTime * 0.05;
  vec2 q = vec2(fbm(p * 2.0 + t), fbm(p * 2.0 - t + 3.0));
  vec2 d = p - (uPointer - 0.5) * asp;
  float near = exp(-dot(d, d) * 6.0);
  float n = fbm(p * 2.2 + q * 1.7 + t + near * 0.7);
  float a = (smoothstep(0.38, 0.95, n) * 0.6 + near * 0.3) * uStrength;
  gl_FragColor = vec4(uAccent * a, a); // premultiplied alpha: blends over the page background
}`;

export function HeroShader() {
  const hostRef = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();

  useEffect(() => {
    const host = hostRef.current;
    if (!host || reduce) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (conn?.saveData) return;

    let disposed = false;
    let cleanup = () => {};

    (async () => {
      const { Renderer, Program, Mesh, Triangle, Color, Vec2 } = await import("ogl");
      if (disposed) return;
      const coarse = window.matchMedia("(pointer: coarse)").matches;
      let renderer: InstanceType<typeof Renderer>;
      try {
        renderer = new Renderer({ dpr: coarse ? 1 : 1.25, alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: "low-power" });
      } catch { return; } // no WebGL: the page simply has no aurora
      const gl = renderer.gl;
      gl.canvas.style.cssText = "width:100%;height:100%;display:block";
      host.appendChild(gl.canvas);

      const read = () => {
        const cs = getComputedStyle(document.documentElement);
        const light = document.documentElement.dataset.theme === "light";
        return { color: new Color(cs.getPropertyValue("--accent").trim() || "#00ff99"), strength: light ? 0.28 : 0.45 };
      };
      let theme = read();
      const program = new Program(gl, {
        vertex, fragment, transparent: true, depthTest: false,
        uniforms: { uTime: { value: 0 }, uRes: { value: new Vec2(1, 1) }, uPointer: { value: new Vec2(0.5, 0.5) }, uAccent: { value: theme.color }, uStrength: { value: theme.strength } },
      });
      const mesh = new Mesh(gl, { geometry: new Triangle(gl), program });

      const resize = () => {
        const w = host.clientWidth || 1, h = host.clientHeight || 1;
        renderer.setSize(w, h);
        program.uniforms.uRes.value.set(w, h);
      };
      const ro = new ResizeObserver(resize);
      ro.observe(host);
      resize();

      const target = new Vec2(0.5, 0.5), current = new Vec2(0.5, 0.5);
      const aim = () => {
        const r = host.getBoundingClientRect();
        target.set((cursorX.get() - r.left) / r.width, 1 - (cursorY.get() - r.top) / r.height);
      };
      const offX = cursorX.on("change", aim);
      const offY = cursorY.on("change", aim);
      const onTheme = () => { theme = read(); program.uniforms.uAccent.value = theme.color; program.uniforms.uStrength.value = theme.strength; };
      window.addEventListener("themechange", onTheme);

      let visible = false, raf = 0, last = 0, running = false;
      const frameGap = coarse ? 1000 / 30 : 1000 / 60;
      const loop = (now: number) => {
        raf = 0;
        if (!visible || document.hidden) return;
        if (now - last >= frameGap) {
          last = now;
          current.x += (target.x - current.x) * 0.07;
          current.y += (target.y - current.y) * 0.07;
          program.uniforms.uTime.value = now / 1000;
          program.uniforms.uPointer.value.set(current.x, current.y);
          renderer.render({ scene: mesh });
          if (!running) { running = true; host.dataset.shader = "running"; }
        }
        raf = requestAnimationFrame(loop);
      };
      const start = () => {
        if (raf || document.hidden || !visible) return;
        raf = requestAnimationFrame(loop);
      };
      const stop = () => {
        if (raf) cancelAnimationFrame(raf);
        raf = 0;
        if (running) { running = false; host.dataset.shader = "paused"; }
      };
      const io = new IntersectionObserver(([e]) => {
        visible = e.isIntersecting;
        if (visible) start();
        else stop();
      });
      const onVisibility = () => { if (document.hidden) stop(); else start(); };
      document.addEventListener("visibilitychange", onVisibility);
      io.observe(host);

      const onLost = (e: Event) => { e.preventDefault(); stop(); };
      gl.canvas.addEventListener("webglcontextlost", onLost);

      cleanup = () => {
        stop(); io.disconnect(); ro.disconnect();
        offX(); offY();
        window.removeEventListener("themechange", onTheme);
        document.removeEventListener("visibilitychange", onVisibility);
        gl.canvas.removeEventListener("webglcontextlost", onLost);
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        gl.canvas.remove();
      };
    })();

    return () => { disposed = true; cleanup(); };
  }, [reduce]);

  return <div ref={hostRef} aria-hidden data-hero-shader className="pointer-events-none absolute inset-0 [mask-image:linear-gradient(to_bottom,#000_55%,transparent)]" />;
}
