import type { MetadataRoute } from "next";
import { articles } from "@/content/articles";
import { legalPages } from "@/content/legal";
import { publishedProjects } from "@/content/projects";
import { site } from "@/content/site";

/** Generated from public routes and published entries only. */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${site.url.replace(/\/$/, "")}${path}`;

  const staticRoutes = ["/", "/work", "/services", "/industries", "/about", "/contact"];
  return [
    ...staticRoutes.map((path) => ({
      url: url(path),
      changeFrequency: path === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : 0.8,
    })),
    ...publishedProjects.map((project) => ({
      url: url(`/work/${project.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
    ...(articles.length
      ? [
          { url: url("/insights"), changeFrequency: "weekly" as const, priority: 0.7 },
          ...articles.map((article) => ({
            url: url(`/insights/${article.slug}`),
            lastModified: article.date,
            changeFrequency: "yearly" as const,
            priority: 0.6,
          })),
        ]
      : []),
    ...legalPages.map((page) => ({
      url: url(`/${page.slug}`),
      changeFrequency: "yearly" as const,
      priority: 0.2,
    })),
  ];
}
