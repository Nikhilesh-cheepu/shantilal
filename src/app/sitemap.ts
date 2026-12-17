import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/config/site";
import { pages } from "@/data/departments";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes: { path: string; priority: number; changeFrequency: "weekly" | "monthly" }[] = [
    { path: "/", priority: 1, changeFrequency: "weekly" },
    { path: "/departments", priority: 0.9, changeFrequency: "monthly" },
    { path: "/doctors", priority: 0.8, changeFrequency: "monthly" },
    { path: "/emergency", priority: 0.9, changeFrequency: "monthly" },
    { path: "/reviews", priority: 0.7, changeFrequency: "weekly" },
    { path: "/about", priority: 0.6, changeFrequency: "monthly" },
    { path: "/contact", priority: 0.8, changeFrequency: "monthly" },
  ];

  return [
    ...staticRoutes.map((r) => ({
      url: absoluteUrl(r.path),
      changeFrequency: r.changeFrequency,
      priority: r.priority,
    })),
    ...pages.map((p) => ({
      url: absoluteUrl(`/departments/${p.slug}`),
      changeFrequency: "monthly" as const,
      priority: p.featured ? 0.85 : 0.7,
    })),
  ];
}
