import type { MetadataRoute } from "next";
import profile from "@/content/profile.json";
import { siteUrl } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", ...profile.projects.map((p) => `/projects/${p.slug}`)].map((path) => ({
    url: `${siteUrl}${path}`,
    lastModified: new Date(),
  }));
}
