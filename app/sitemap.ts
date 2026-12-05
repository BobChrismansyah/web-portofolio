import type { MetadataRoute } from "next";
import profile from "@/content/profile.json";
import { siteUrl } from "@/lib/site";

export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/multimedia", ...profile.projects.map((p) => `/projects/${p.slug}`)].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
  }));
}
