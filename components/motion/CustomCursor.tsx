"use client";
import { useEffect, useState } from "react";
import { motion, useSpring } from "motion/react";
import { MoveHorizontal } from "lucide-react";
import { cursorX, cursorY } from "@/lib/pointer";
import { useSite } from "@/components/providers/SiteProvider";
import { useFinePointer } from "@/lib/useReducedMotion";

export function CustomCursor() {
  const fine = useFinePointer();
  const { t } = useSite();
  const [variant, setVariant] = useState("default");
  const [text, setText] = useState("");
  const springX = useSpring(cursorX, { damping: 25, stiffness: 300, mass: 0.5 });
  const springY = useSpring(cursorY, { damping: 25, stiffness: 300, mass: 0.5 });

  useEffect(() => {
    if (!fine) return;
    document.documentElement.classList.add("has-custom-cursor");
    const over = (e: PointerEvent) => {
      const el = (e.target as Element).closest("[data-cursor]");
      setVariant(el?.getAttribute("data-cursor") ?? "default");
      setText(el?.getAttribute("data-cursor-text") ?? "");
    };
    window.addEventListener("pointerover", over, { passive: true });
    return () => {
      document.documentElement.classList.remove("has-custom-cursor");
      window.removeEventListener("pointerover", over);
    };
  }, [fine]);

  if (!fine || variant === "hidden") return null;

  const isLabel = variant === "view" || variant === "drag";
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[9999]">
      <motion.div style={{ x: cursorX, y: cursorY, translateX: "-50%", translateY: "-50%" }}
        className="cursor-ring absolute left-0 top-0 h-1.5 w-1.5 place-items-center rounded-full bg-white mix-blend-difference" />
      <motion.div style={{ x: springX, y: springY, translateX: "-50%", translateY: "-50%" }}
        animate={{ scale: variant === "link" ? 1.8 : 1, opacity: isLabel ? 0 : 1 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="cursor-ring absolute left-0 top-0 h-10 w-10 place-items-center rounded-full border border-white/70 mix-blend-difference" />
      <motion.div style={{ x: springX, y: springY, translateX: "-50%", translateY: "-50%" }}
        animate={{ scale: isLabel ? 1 : 0.7, opacity: isLabel ? 1 : 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 25 }}
        className="cursor-ring absolute left-0 top-0 h-20 w-20 place-items-center rounded-full bg-[var(--accent)] text-on-accent">
        <span className="flex flex-col items-center gap-1 text-[10px] font-bold uppercase tracking-[0.18em]">
          {variant === "drag" && <MoveHorizontal size={16} strokeWidth={2.5} />}
          {text || (variant === "drag" ? "DRAG" : t("projectsView"))}
        </span>
      </motion.div>
    </div>
  );
}
