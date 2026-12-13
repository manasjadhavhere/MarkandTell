import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { industries } from "@/content/industries";
import s from "@/components/page.module.css";

export const metadata: Metadata = {
  title: "Industries",
  description:
    "The sectors MarkandTell aims to support, from healthcare and real estate to SaaS, startups and B2B, and how we shape marketing around each audience.",
  alternates: { canonical: "/industries" },
};

const TAG_ACCENTS = ["#eb9191", "#c8ec85", "#828ef5", "#e66464"] as const;

export default function IndustriesPage() {
  return (
    <div className="page">
      <PageHero
        eyebrow="Industries"
        title="Different worlds."
        accent="One creative mindset."
        variant="compass"
        lede="Every business faces a different challenge. We build marketing approaches around the audience, the industry and the decision you want people to make. Explore the sectors we aim to support."
      />

      <section className="section" aria-labelledby="sectors-title">
        <h2 id="sectors-title" className="visually-hidden">
          Sectors we aim to support
        </h2>
        <ul className={s.cols2} data-stagger="65">
          {industries.map((industry, index) => {
            const accentColor = TAG_ACCENTS[index % TAG_ACCENTS.length];
            return (
              <li
                key={industry.slug}
                id={industry.slug}
                className="glow-shell"
                data-anim={index % 2 === 0 ? "left" : "right"}
              >
                <div className={`glow-inner ${s.industryCard}`} data-spotlight="flat">
                  <div className={s.cardDots} aria-hidden="true">
                    <svg viewBox="0 0 120 120" fill="none">
                      <circle cx="60" cy="60" r="50" stroke={accentColor} strokeWidth="1" strokeDasharray="2 6" />
                      <circle cx="60" cy="60" r="30" stroke={accentColor} strokeWidth="1" strokeDasharray="2 5" />
                    </svg>
                  </div>
                  <div className={s.industryBody}>
                    <span className={s.sectorPill} style={{ borderColor: accentColor, color: accentColor }}>
                      {String(index + 1).padStart(2, "0")} / Sector
                    </span>
                    <span className={s.big} aria-hidden="true">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <h3 className={s.cardTitle}>{industry.name}</h3>
                    <p className={s.cardCopy}>{industry.description}</p>
                    <Link className="link-under" href="/contact" style={{ marginTop: 12 }}>
                      Explore approach <span aria-hidden="true">→</span>
                    </Link>
                  </div>
                  <div className={s.industryArt} aria-hidden="true">
                    <Image
                      src={`/art/industries/${industry.slug}.webp`}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, 220px"
                      className={s.industryArtImg}
                    />
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <CtaBand
        title="Your industry. Your challenges."
        accent="Your story."
        text="Let’s explore a marketing approach shaped around the way your business works."
        cta="Talk about your industry"
      />
    </div>
  );
}
