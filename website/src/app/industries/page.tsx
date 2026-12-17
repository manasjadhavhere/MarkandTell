import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { IndustriesArch } from "@/features/industries/IndustriesArch";

export const metadata: Metadata = {
  title: "Industries",
  description:
    "The sectors MarkandTell aims to support, from healthcare and real estate to SaaS, startups and B2B, and how we shape marketing around each audience.",
  alternates: { canonical: "/industries" },
};

export default function IndustriesPage() {
  return (
    <div className="page">
      <IndustriesArch />

      <CtaBand
        title="Your industry. Your challenges."
        accent="Your story."
        text="Let’s explore a marketing approach shaped around the way your business works."
        cta="Talk about your industry"
      />
    </div>
  );
}
