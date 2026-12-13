import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { publishedProjects } from "@/content/projects";
import s from "@/components/page.module.css";
import { WorkList } from "./WorkList";
import w from "./work.module.css";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Ideas made visible. Explore how MarkandTell turns strategy, storytelling and design into identities and digital experiences with a point of view.",
  alternates: { canonical: "/work" },
};

const FOCUS_CARDS = [
  {
    title: "Brand Identity",
    text: "Positioning, messaging and visual systems shaped to make a brand unmistakable.",
    href: "/services#brand-strategy-identity",
    art: "/art/services/brand-strategy-identity.webp",
  },
  {
    title: "Creative & Content",
    text: "Visual storytelling, social communication and motion crafted with editorial clarity.",
    href: "/services#creative-content-production",
    art: "/art/services/creative-content-production.webp",
  },
  {
    title: "Digital Campaigns",
    text: "Websites, SEO and integrated campaigns built around real business objectives.",
    href: "/services#integrated-marketing-campaigns",
    art: "/art/services/integrated-marketing-campaigns.webp",
  },
];

export default function WorkPage() {
  return (
    <div className="page">
      <PageHero
        eyebrow="Work"
        title="Ideas"
        accent="made visible."
        variant="constellation"
        lede="The best creative work is more than something that looks good. It answers a question, communicates a point of view and gives people a reason to pay attention."
      />

      <section className={`section ${w.paperSky}`} aria-labelledby="featured-title">
        <div className="section__head">
          <h2 id="featured-title" className="section__title" data-anim="blur">
            Featured <em>project.</em>
          </h2>
          <p className="section__lede" data-anim="up" data-delay="100">
            Client projects will appear here once they are approved for publication, with verified
            outcomes and authorised visuals.
          </p>
        </div>
        <WorkList projects={publishedProjects} />
      </section>

      <section className="section" aria-labelledby="focus-title">
        <div className="section__head">
          <div data-anim="blur">
            <p className="overline mono">Our creative focus</p>
            <h2 id="focus-title" className="section__title" style={{ marginTop: 24 }}>
              From strategy to <em>stories that stand out.</em>
            </h2>
          </div>
          <div data-anim="up" data-delay="100">
            <p className="section__lede">
              Explore how different creative disciplines come together: distinctive identities,
              purposeful content, compelling visual storytelling and digital experiences shaped around
              business objectives.
            </p>
            <p style={{ marginTop: 20 }}>
              <Link className="btn" href="/services">
                Discover our services <span className="btn-dot" aria-hidden="true" />
              </Link>
            </p>
          </div>
        </div>

        <ul className={s.cols3} data-stagger="110">
          {FOCUS_CARDS.map((card, idx) => (
            <li
              key={card.title}
              className={`${s.accentCard} ${s[`accentCard--${idx}`]}`}
              data-anim="up"
            >
              <div className={s.cardDots} aria-hidden="true">
                <svg viewBox="0 0 120 120" fill="none">
                  <circle cx="60" cy="60" r="50" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 6" />
                  <circle cx="60" cy="60" r="30" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 5" />
                </svg>
              </div>
              <div className={s.accentArt} aria-hidden="true">
                <Image
                  src={card.art}
                  alt=""
                  fill
                  sizes="(max-width: 760px) 100vw, 360px"
                  className={s.accentArtImg}
                />
              </div>
              <span className="mono">0{idx + 1} / Focus</span>
              <h3 className={s.cardTitle}>{card.title}</h3>
              <p>{card.text}</p>
              <Link className="link-under" href={card.href} style={{ marginTop: 6 }}>
                Explore discipline <span aria-hidden="true">→</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="philosophy-title">
        <div className="section__head">
          <h2 id="philosophy-title" className="section__title" data-line-group>
            <span data-line-reveal>Behind every creative,</span>{" "}
            <span data-line-reveal>
              <em>there’s a reason.</em>
            </span>
          </h2>
          <div data-anim="up" data-delay="110">
            <p className="section__lede">
              We believe the most interesting part of a project is not just what it looks like, but
              why it exists. Our work is shaped by the challenge, the audience, the insight and the
              idea.
            </p>
            <p style={{ marginTop: 22 }}>
              <Link className="btn" href="/contact">
                Start your own project <span className="btn-dot" aria-hidden="true" />
              </Link>
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
