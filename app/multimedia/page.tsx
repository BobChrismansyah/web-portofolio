import type { Metadata } from "next";
import { photo, webp } from "@/lib/media";
import { MultimediaPage } from "@/components/sections/MultimediaPage";

const title = "Multimedia — Live Production, Audio & Visual Editing";
const description =
  "Bob Chrismansyah's multimedia work: vMix live switching, sound engineering, event and concert volunteering, plus video and photo editing with Premiere Pro, CapCut, Photoshop, and Canva.";
const cover = photo("work-multimedia-foh");

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/multimedia" },
  openGraph: {
    type: "website",
    title,
    description,
    url: "/multimedia",
    images: cover ? [{ url: webp(cover, 1280), width: 1280, height: Math.round(1280 / cover.aspect), alt: cover.alt }] : undefined,
  },
  twitter: { card: "summary_large_image", title, description },
};

export default function Page() {
  return <MultimediaPage />;
}
