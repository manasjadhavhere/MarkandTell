export const portfolioCategories = [
  "All Work",
  "Brand & Identity",
  "Social Media",
  "Creative & Content",
  "Campaigns",
  "Digital Experiences",
] as const;

export type PortfolioCategory = (typeof portfolioCategories)[number];

export type ProjectStudy = {
  id: "points" | "currents" | "constellation";
  title: string;
  figure: string;
  caption: string;
};

export type Project = {
  slug: string;
  title: string;
  subtitle: string;
  /** Category labels used by the Work filters once client cases are approved. */
  categories: Exclude<PortfolioCategory, "All Work">[];
  disciplines: string[];
  /** "self-initiated" projects are concepts, not client commissions. */
  kind: "self-initiated" | "client";
  summary: string;
  brief: string[];
  concept: string[];
  studies: ProjectStudy[];
  /** Only approved projects are routable, linked or listed in the sitemap. */
  published: boolean;
};

export const projects: Project[] = [
  {
    slug: "markandtell",
    title: "MarkandTell, by MarkandTell.",
    subtitle: "The Art of Being Noticed.",
    categories: ["Brand & Identity", "Digital Experiences"],
    disciplines: ["Brand identity", "Website storytelling", "Digital experience concept"],
    kind: "self-initiated",
    summary:
      "Our own brand is a canvas for the way we think. Built around our three-part promise, the website concept explores how typography, storytelling and a clear point of view can turn a digital presence into a memorable brand experience.",
    brief: [
      "Every agency says it can make a brand memorable. The brief we set ourselves was to prove it with our own: take a three-part promise, We Build, You Grow, They Notice, and give it an identity and a digital presence that explain it without a paragraph of explanation.",
      "This is a self-initiated concept, not a client commission and not a completed live project. It shows how we approach identity, typography and storytelling when the only stakeholder is us.",
    ],
    concept: [
      "An individual point carries very little information. Bring enough points into a relationship and three people appear. This study uses our own emblem to explore how a collection of ideas becomes a recognisable identity.",
      "The emblem is read as strategy, storytelling and design coming together. The website opens on that idea: a field of points that gathers, scroll by scroll, into the mark, with the headline arriving in three beats to match.",
    ],
    studies: [
      {
        id: "points",
        title: "Points",
        figure: "Fig. 1",
        caption: "The mark as a field of individual points, offset and not yet in agreement.",
      },
      {
        id: "currents",
        title: "Currents",
        figure: "Fig. 2",
        caption: "The three figures drawn apart, each carrying its own current before they meet.",
      },
      {
        id: "constellation",
        title: "Constellation",
        figure: "Fig. 3",
        caption: "Points and figures resolved into one recognisable identity.",
      },
    ],
    published: true,
  },
];

export const publishedProjects = projects.filter((project) => project.published);

export function getProject(slug: string) {
  return publishedProjects.find((project) => project.slug === slug);
}
