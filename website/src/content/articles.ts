export const insightCategories = [
  "Brand & Strategy",
  "Social & Content",
  "Creative Culture",
  "Digital & Growth",
  "AI & Technology",
  "Industry Perspectives",
] as const;

export type InsightCategory = (typeof insightCategories)[number];

export type Article = {
  slug: string;
  title: string;
  description: string;
  category: InsightCategory;
  /** ISO date, e.g. 2027-01-15 */
  date: string;
  readingMinutes?: number;
  body: string[];
};

/**
 * Finished, approved articles only. The proposed headlines in the revised copy
 * are deliberately not listed here; add an entry when its article is ready.
 * While this list is empty the Insights link stays out of navigation, the
 * sitemap and search indexing.
 */
export const articles: Article[] = [];

export function getArticle(slug: string) {
  return articles.find((article) => article.slug === slug);
}
