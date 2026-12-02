"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useInView, useSpring } from "motion/react";
import { cursorX, cursorY } from "@/lib/pointer";
import { spring } from "@/lib/motion";
import { useFinePointer } from "@/lib/useReducedMotion";

export function MagneticLetterText({ text, className = "" }: { text: string; className?: string }) {
  const words = text.split(" ");
  return (
    <span className={`${className} outline-none`} aria-label={text}>
      {words.map((word, wi) => (
        <span key={wi}>
          <span className="inline-block whitespace-nowrap">
            {[...word].map((ch, i) => (
              <motion.span key={i} aria-hidden className="inline-block transition-colors hover:text-accent"
                whileHover={{ y: -8, scale: 1.15 }} transition={spring}>
                {ch}
              </motion.span>
            ))}
          </span>
          {wi < words.length - 1 ? " " : null}
        </span>
      ))}
    </span>
  );
}

export function TextRoll({ text }: { text: string }) {
  return <span className="roll"><span>{text}</span><span aria-hidden>{text}</span></span>;
}

const glyphs = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&";

export function ScrambleText(props: { text: string; className?: string }) {
  return <Scramble key={props.text} {...props} />;
}

function Scramble({ text, className = "" }: { text: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const [out, setOut] = useState(text);
  const timer = useRef<ReturnType<typeof setInterval> | undefined>(undefined);

  const run = useCallback(() => {
    if (timer.current) return;
    let frame = 0;
    timer.current = setInterval(() => {
      frame++;
      setOut([...text].map((ch, i) => i < frame / 3 || ch === " " ? ch : glyphs[Math.floor(Math.random() * glyphs.length)]).join(""));
      if (frame / 3 >= text.length) {
        clearInterval(timer.current);
        timer.current = undefined;
        setOut(text);
      }
    }, 30);
  }, [text]);

  useEffect(() => {
    if (inView) run();
  }, [inView, run]);

  useEffect(() => () => clearInterval(timer.current), []);

  return <span ref={ref} className={className} aria-label={text} onMouseEnter={run} onFocus={run}>{out}</span>;
}

export function FloatingImageHover({ src, label, children }: { src?: string; label: string; children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const fine = useFinePointer();
  const x = useSpring(cursorX, { stiffness: 200, damping: 20 });
  const y = useSpring(cursorY, { stiffness: 200, damping: 20 });

  useEffect(() => {
    if (!open) return;
    const close = () => setOpen(false);
    window.addEventListener("scroll", close, { passive: true });
    return () => window.removeEventListener("scroll", close);
  }, [open]);

  if (!fine || !src) return <>{children}</>;
  return (
    <>
      <div onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}
        onFocus={() => setOpen(true)} onBlur={() => setOpen(false)} data-cursor="view" data-cursor-text={label}>
        {children}
      </div>
      <AnimatePresence>
        {open && (
          <motion.img src={src} alt="" aria-hidden loading="lazy" decoding="async"
            style={{ x, y, translateX: "24px", translateY: "-50%", rotate: 4 }}
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}
            className="pointer-events-none fixed left-0 top-0 z-40 h-48 w-72 rounded-xl border border-line object-cover shadow-2xl" />
        )}
      </AnimatePresence>
    </>
  );
}
