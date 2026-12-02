"use client";
import { motion } from "motion/react";
import { useFinePointer } from "@/lib/useReducedMotion";

export function DraggableBadge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const fine = useFinePointer();
  if (!fine) return <div className={className}>{children}</div>;
  return (
    <motion.div drag dragConstraints={{ left: -100, right: 100, top: -50, bottom: 50 }}
      dragElastic={0.4} whileDrag={{ scale: 1.1, cursor: "grabbing" }} whileHover={{ scale: 1.04 }}
      data-cursor="drag" className={`inline-block touch-none ${className}`}>
      {children}
    </motion.div>
  );
}
