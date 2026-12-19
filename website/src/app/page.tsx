import type { Metadata } from "next";
import { ConstellationHero } from "@/features/constellation/ConstellationHero";
import {
  HomeCapabilitiesStack,
  HomeContact,
  HomeDisciplinesAndPromise,
  HomeManifestoQuote,
} from "@/features/constellation/HomeSections";
import { SectionMotion } from "@/features/constellation/SectionMotion";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: { absolute: `${site.name} — ${site.tagline} Creative & digital marketing, Mumbai` },
  description: site.description,
  alternates: { canonical: "/" },
};

export default function HomePage() {
  return (
    <>
      <ConstellationHero />
      <HomeCapabilitiesStack />
      <HomeDisciplinesAndPromise />
      <HomeManifestoQuote />
      <HomeContact />
      <SectionMotion />
    </>
  );
}
