import type { Metadata } from "next";
import { notFound } from "next/navigation";
import profile from "@/content/profile.json";
import { photo, webp } from "@/lib/media";
import { CaseStudy } from "@/components/sections/CaseStudy";

type Params = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return profile.projects.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const project = profile.projects.find((p) => p.slug === slug);
  if (!project) return { title: "404" };
  const cover = photo(project.cover);
  return {
    title: project.title,
    description: project.summary.slice(0, 160),
    alternates: { canonical: `/projects/${project.slug}` },
    openGraph: {
      type: "article",
      title: project.title,
      description: project.summary.slice(0, 160),
      url: `/projects/${project.slug}`,
      images: cover ? [{ url: webp(cover, 1280), width: 1280, height: Math.round(1280 / cover.aspect), alt: cover.alt }] : undefined,
    },
    twitter: { card: "summary_large_image", title: project.title, description: project.summary.slice(0, 160) },
  };
}

export default async function CaseStudyPage({ params }: Params) {
  const { slug } = await params;
  const project = profile.projects.find((p) => p.slug === slug);
  if (!project) notFound();
  return <CaseStudy slug={slug} />;
}
