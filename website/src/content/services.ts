export type Service = {
  slug: string;
  number: string;
  name: string;
  headline: string;
  summary: string;
  capabilities: string[];
};

export const services: Service[] = [
  {
    slug: "brand-strategy-identity",
    number: "01",
    name: "Brand Strategy & Identity",
    headline: "Build a brand worth remembering.",
    summary:
      "Clarity creates confidence. We help businesses define what they stand for, who they speak to and how they should show up in the world.",
    capabilities: [
      "Brand positioning",
      "Audience and competitor research",
      "Messaging",
      "Visual identity",
      "Brand guidelines",
    ],
  },
  {
    slug: "social-media-marketing",
    number: "02",
    name: "Social Media Marketing",
    headline: "Give people a reason to follow.",
    summary:
      "A feed is not a strategy. We build social communication around meaningful content, a consistent voice and a clear understanding of your audience.",
    capabilities: [
      "Social strategy",
      "Content calendars",
      "Social media management",
      "Community engagement",
      "Moment marketing",
      "Campaign reporting",
    ],
  },
  {
    slug: "creative-content-production",
    number: "03",
    name: "Creative & Content Production",
    headline: "Make the idea impossible to overlook.",
    summary:
      "We turn stories and strategies into visual communication that feels distinctive, relevant and recognisable across formats.",
    capabilities: [
      "Graphic design",
      "Advertising creatives",
      "Copywriting",
      "Motion graphics",
      "Reels and short-form video",
      "Campaign assets",
    ],
  },
  {
    slug: "performance-marketing",
    number: "04",
    name: "Performance Marketing",
    headline: "Turn attention into opportunity.",
    summary:
      "We plan paid campaigns around business objectives, audience intent and measurable actions, then use performance insights to refine the approach.",
    capabilities: [
      "Google Ads",
      "Meta Ads",
      "LinkedIn Ads",
      "Lead generation",
      "Retargeting",
      "Campaign testing and optimisation",
    ],
  },
  {
    slug: "website-digital-experiences",
    number: "05",
    name: "Website & Digital Experiences",
    headline: "Make your first impression count.",
    summary:
      "Your website should do more than exist. We shape digital experiences that explain your value clearly, establish credibility and guide visitors towards meaningful action.",
    capabilities: [
      "Website strategy",
      "UI/UX",
      "Website design",
      "Landing pages",
      "Website copy",
      "Conversion optimisation",
    ],
  },
  {
    slug: "search-engine-optimisation",
    number: "06",
    name: "Search Engine Optimisation",
    headline: "Be found when it matters.",
    summary:
      "We help build a search presence around what your audience is looking for, with useful content and a website that is easier to discover and navigate.",
    capabilities: [
      "Keyword research",
      "On-page SEO",
      "Local SEO",
      "Technical SEO reviews",
      "Search-led content planning",
    ],
  },
  {
    slug: "email-marketing-automation",
    number: "07",
    name: "Email Marketing & Automation",
    headline: "Keep the conversation going.",
    summary:
      "The relationship with a customer does not end at the first click. We plan relevant communication that nurtures interest and encourages the next step.",
    capabilities: [
      "Email campaigns",
      "Emailer design",
      "Audience segmentation",
      "CRM communication",
      "Nurturing journeys",
      "Marketing automation",
    ],
  },
  {
    slug: "integrated-marketing-campaigns",
    number: "08",
    name: "Integrated Marketing & Campaigns",
    headline: "One idea. Every right touchpoint.",
    summary:
      "We connect messages, channels and creative assets around a shared campaign objective, so audiences experience a coherent story wherever they encounter your brand.",
    capabilities: [
      "Integrated campaign strategy",
      "Product launches",
      "Event marketing",
      "B2B campaigns",
      "Brand communications",
    ],
  },
];

export const NOT_SURE_VALUE = "not-sure";

/** Options for the enquiry form's service selection. */
export const serviceOptions = [
  ...services.map((service) => ({ value: service.slug, label: service.name })),
  { value: NOT_SURE_VALUE, label: "Not sure yet" },
];

export function isServiceValue(value: string) {
  return serviceOptions.some((option) => option.value === value);
}

/** Four overview disclosures used on the homepage studio section. */
export const homeCapabilities = [
  {
    title: "Brand strategy & identity",
    body: "Audience research, positioning, messaging and visual identity give your brand a consistent voice.",
    href: "/services#brand-strategy-identity",
  },
  {
    title: "Creative & content production",
    body: "We turn that voice into design, copy, motion and campaign assets people can recognise across formats.",
    href: "/services#creative-content-production",
  },
  {
    title: "Websites & digital experiences",
    body: "Website strategy, interface design and copy guide your visitors from a first impression to a clear next step.",
    href: "/services#website-digital-experiences",
  },
  {
    title: "Marketing & campaigns",
    body: "Social media, search, email and paid campaigns connect your story to the right audience. We track how people respond and refine the work.",
    href: "/services#integrated-marketing-campaigns",
  },
];
