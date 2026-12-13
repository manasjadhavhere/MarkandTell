export type LegalPage = {
  slug: "privacy" | "terms";
  navLabel: string;
  title: string;
  /** Approved paragraphs. Leave empty until the studio supplies approved text. */
  body: string[];
  updated?: string;
};

/**
 * Only pages with approved text are routable and linked. Add the approved
 * paragraphs to `body` to publish a page; no other change is needed.
 */
const drafts: LegalPage[] = [
  { slug: "privacy", navLabel: "Privacy Policy", title: "Privacy Policy", body: [] },
  { slug: "terms", navLabel: "Terms & Conditions", title: "Terms & Conditions", body: [] },
];

export const legalPages = drafts.filter((page) => page.body.length > 0);

export function getLegalPage(slug: string) {
  return legalPages.find((page) => page.slug === slug);
}
