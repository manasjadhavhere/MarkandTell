import type { Metadata } from "next";
import Link from "next/link";
import { PageHero } from "@/components/PageHero";
import { publishedProjects } from "@/content/projects";
import { WorkList } from "./WorkList";
import w from "./work.module.css";

export const metadata: Metadata = {
  title: "Work",
  description:
    "Ideas made visible. Explore how MarkandTell turns strategy, storytelling and design into identities and digital experiences with a point of view.",
  alternates: { canonical: "/work" },
};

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
