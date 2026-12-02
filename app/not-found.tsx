"use client";
import Link from "next/link";
import { useSite } from "@/components/providers/SiteProvider";

export default function NotFound() {
  const { t } = useSite();
  return (
    <div className="grid min-h-screen place-items-center px-6 text-center">
      <div>
        <p className="font-display text-7xl font-bold text-accent">404</p>
        <p className="mt-4 text-muted">{t("notFoundText")}</p>
        <Link href="/" data-cursor="link" className="underline-draw mt-8 inline-block text-accent">← {t("notFoundBack")}</Link>
      </div>
    </div>
  );
}
