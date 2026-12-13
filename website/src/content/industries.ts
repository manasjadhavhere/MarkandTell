export type Industry = {
  slug: string;
  name: string;
  description: string;
};

/** Target sectors — not a claim of past agency experience. */
export const industries: Industry[] = [
  {
    slug: "healthcare-hospitals",
    name: "Healthcare & Hospitals",
    description:
      "Build confidence through responsible patient education, approachable communication and a consistent, trust-led digital presence.",
  },
  {
    slug: "real-estate",
    name: "Real Estate",
    description:
      "Turn project features into clear, meaningful stories that help prospective buyers understand the value of a property.",
  },
  {
    slug: "retail-consumer-brands",
    name: "Retail & Consumer Brands",
    description:
      "Create distinctive brand experiences that support discovery, consideration and customer loyalty.",
  },
  {
    slug: "hospitality",
    name: "Hospitality",
    description:
      "Communicate the experience before the visit, through visual storytelling, relevant content and campaigns.",
  },
  {
    slug: "education",
    name: "Education",
    description:
      "Make programmes, opportunities and institutional values easier for students and families to understand.",
  },
  {
    slug: "financial-services",
    name: "Financial Services",
    description:
      "Translate complex offerings into clear, responsible communication that supports informed decisions and trust.",
  },
  {
    slug: "technology-saas",
    name: "Technology & SaaS",
    description:
      "Explain what a product does, why it matters and how it helps the people who use it.",
  },
  {
    slug: "startups",
    name: "Startups",
    description:
      "Build a clear brand foundation, test messages and focus marketing efforts as your business evolves.",
  },
  {
    slug: "professional-services",
    name: "Professional Services",
    description:
      "Make expertise visible through credible communication, useful perspectives and a consistent brand identity.",
  },
  {
    slug: "b2b-corporate",
    name: "B2B & Corporate Businesses",
    description:
      "Connect complex offerings with the needs of decision-makers through thought leadership, content and focused campaigns.",
  },
];
