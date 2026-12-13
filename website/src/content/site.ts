import { articles } from "./articles";
import { legalPages } from "./legal";

export const site = {
  name: "MarkandTell",
  tagline: "We Build, You Grow, They Notice.",
  descriptor: "Independent creative & digital marketing agency",
  location: "Mumbai, India",
  description:
    "MarkandTell is an independent creative and digital marketing agency in Mumbai. Strategy, storytelling, design and digital marketing for brands with something to say.",
  /** Production origin. Set NEXT_PUBLIC_SITE_URL once the domain is confirmed. */
  url: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
} as const;

export type NavItem = { label: string; href: string };

const hasPublishedArticles = articles.length > 0;

/** Desktop navigation (the logo links Home, the header button links Contact). */
export const primaryNav: NavItem[] = [
  { label: "Work", href: "/work" },
  { label: "Services", href: "/services" },
  { label: "Industries", href: "/industries" },
  { label: "About", href: "/about" },
  // Insights stays out of public navigation until an article is published.
  ...(hasPublishedArticles ? [{ label: "Insights", href: "/insights" }] : []),
];

/** Full list shown in the mobile menu and footer. */
export const allNav: NavItem[] = [
  { label: "Home", href: "/" },
  ...primaryNav,
  { label: "Contact", href: "/contact" },
];

/** Legal destinations appear only when approved text exists. */
export const legalNav: NavItem[] = legalPages.map((page) => ({
  label: page.navLabel,
  href: `/${page.slug}`,
}));

/**
 * Public contact details. These stay empty until the studio approves them and
 * they are supplied through environment variables, so nothing placeholder-like
 * is ever published.
 */
export const contactDetails = {
  email: process.env.NEXT_PUBLIC_CONTACT_EMAIL ?? "",
  phone: process.env.NEXT_PUBLIC_CONTACT_PHONE ?? "",
  socials: parseSocials(process.env.NEXT_PUBLIC_SOCIAL_LINKS ?? ""),
};

/** "Instagram|https://…,LinkedIn|https://…" */
function parseSocials(raw: string): NavItem[] {
  return raw
    .split(",")
    .map((entry) => entry.trim())
    .filter(Boolean)
    .map((entry) => {
      const [label, href] = entry.split("|").map((part) => part.trim());
      return { label, href };
    })
    .filter((item): item is NavItem => /^https?:\/\//.test(item.href ?? ""));
}
