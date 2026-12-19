import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { ServicesShowcase } from "@/features/services/ServicesShowcase";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Brand strategy, social media, creative production, performance marketing, websites, SEO, email marketing and integrated campaigns from MarkandTell, Mumbai.",
  alternates: { canonical: "/services" },
};

export default function ServicesPage() {
  return (
    <div className="page">
      <PageHero
        eyebrow="Services"
        title="Good ideas deserve"
        accent="great execution."
        variant="orbit"
        lede="From the first question to the final creative, we bring the right mix of strategy, design, content and digital marketing to help your brand move forward. No unnecessary noise. Just work with a purpose."
        actions={
          <Link className="btn" href="/contact">
            Find the right service <span className="btn-dot" aria-hidden="true" />
          </Link>
        }
      />

      <ServicesShowcase />

      <CtaBand
        title="Not sure where"
        accent="to begin?"
        text="You don’t need to know which service you need before talking to us. Tell us what your business is trying to achieve."
        cta="Let’s find your starting point"
        href="/contact?service=not-sure"
      />
    </div>
  );
}
