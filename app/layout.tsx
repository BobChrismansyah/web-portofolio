import type { Metadata, Viewport } from "next";
import { Geist, Space_Grotesk } from "next/font/google";
import "./globals.css";
import profile from "@/content/profile.json";
import { siteUrl } from "@/lib/site";
import { SiteProvider } from "@/components/providers/SiteProvider";
import { SmoothScrollProvider } from "@/components/providers/SmoothScrollProvider";
import { ScrollProgress } from "@/components/ui/ScrollProgress";
import { CommandPalette } from "@/components/ui/CommandPalette";
import { CustomCursor } from "@/components/motion/CustomCursor";
import { DollyZoom } from "@/components/motion/DollyZoom";
import { Navbar } from "@/components/sections/Navbar";
import { Footer } from "@/components/sections/Footer";

const sans = Geist({ variable: "--font-geist-sans", subsets: ["latin"], display: "swap" });
const display = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"], display: "swap" });

const description = profile.summary.slice(0, 160);

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: profile.name, template: `%s | ${profile.name}` },
  description,
  applicationName: profile.name,
  authors: [{ name: profile.name, url: siteUrl }],
  creator: profile.name,
  keywords: ["portofolio", "system administration", "cloud", "virtualization", "IT support", "Makassar"],
  alternates: { canonical: "/" },
  openGraph: {
    type: "profile",
    title: profile.name,
    description,
    url: "/",
    siteName: profile.name,
    locale: "id_ID",
  },
  twitter: { card: "summary_large_image", title: profile.name, description },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#08090b" };

const themeScript = `(function(){try{var t=localStorage.getItem("theme");document.documentElement.dataset.theme=t==="light"?"light":"dark";}catch(e){document.documentElement.dataset.theme="dark";}try{if(localStorage.getItem("dollyzoom")==="1")document.documentElement.dataset.dollyzoom="on";}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const jsonLd = JSON.stringify({
    "@context": "https://schema.org",
    "@type": "Person",
    name: profile.name,
    jobTitle: profile.role,
    url: siteUrl,
    image: `${siteUrl}/media/photos/bob-1280.webp`,
    email: `mailto:${profile.contact.email}`,
    address: { "@type": "PostalAddress", addressLocality: profile.contact.location },
    sameAs: profile.socials.map((s) => s.url),
    alumniOf: profile.education.map((e) => ({ "@type": "EducationalOrganization", name: e.school })),
    knowsAbout: profile.skills.flatMap((s) => s.items),
  }).replace(/</g, "\\u003c");

  return (
    <html lang="id" suppressHydrationWarning className={`${sans.variable} ${display.variable}`}>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="isolate min-h-svh overflow-x-clip bg-bg text-fg antialiased">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
        <DollyZoom />
        <SiteProvider>
          <SmoothScrollProvider>
            <ScrollProgress />
            <CustomCursor />
            <Navbar />
            <CommandPalette />
            <main id="main">{children}</main>
            <Footer />
          </SmoothScrollProvider>
        </SiteProvider>
      </body>
    </html>
  );
}
