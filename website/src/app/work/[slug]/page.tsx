import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { StudyArt, studyLabel } from "@/components/StudyArt";
import { getProject, publishedProjects } from "@/content/projects";
import s from "@/components/page.module.css";
import w from "../work.module.css";

export const dynamicParams = false;

export function generateStaticParams() {
  return publishedProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) return {};
  return {
    title: `${project.title} ${project.subtitle}`.trim(),
    description: project.summary,
    alternates: { canonical: `/work/${project.slug}` },
  };
}

export default async function ProjectPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();

  return (
    <div className="page">
      <PageHero
        eyebrow={project.kind === "self-initiated" ? "Self-initiated identity study" : "Case study"}
        title={project.title}
        accent={project.subtitle}
        variant="constellation"
        lede={project.summary}
        actions={
          <Link className="link-under" href="/work">
            <span aria-hidden="true">←</span> All work
          </Link>
        }
      />

      <section className="section" aria-label="Brief and concept">
        <div className={s.cols2}>
          <article className="glow-shell" aria-labelledby="brief-title" data-anim="left">
            <div className={`glow-inner ${s.cardRich}`} data-spotlight="flat">
              <div className={s.cardDots} aria-hidden="true">
                <svg viewBox="0 0 120 120" fill="none">
                  <circle cx="60" cy="60" r="50" stroke="#eb9191" strokeWidth="1" strokeDasharray="2 6" />
                </svg>
              </div>
              <span className={s.sectorPill} style={{ borderColor: "#eb9191", color: "#eb9191" }}>
                01 / The Brief
              </span>
              <h2 id="brief-title" className={s.cardTitle}>
                A promise to <em>prove.</em>
              </h2>
              <div className={s.prose} style={{ marginTop: 8 }}>
                {project.brief.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
                {project.kind === "self-initiated" && (
                  <p className={s.note}>
                    Self-initiated concept. This is not a client commission and not a completed live
                    website.
                  </p>
                )}
              </div>
            </div>
          </article>

          <article className="glow-shell" aria-labelledby="concept-title" data-anim="right" data-delay="110">
            <div className={`glow-inner ${s.cardRich}`} data-spotlight="flat">
              <div className={s.cardDots} aria-hidden="true">
                <svg viewBox="0 0 120 120" fill="none">
                  <circle cx="60" cy="60" r="50" stroke="#c8ec85" strokeWidth="1" strokeDasharray="2 6" />
                </svg>
              </div>
              <span className={s.sectorPill} style={{ borderColor: "#c8ec85", color: "#c8ec85" }}>
                02 / The Concept
              </span>
              <h2 id="concept-title" className={s.cardTitle}>
                A point of view, <em>made visible.</em>
              </h2>
              <div className={s.prose} style={{ marginTop: 8 }}>
                {project.concept.map((paragraph) => (
                  <p key={paragraph}>{paragraph}</p>
                ))}
              </div>
            </div>
          </article>
        </div>
      </section>

      <section className={`section ${w.paperSky}`} aria-labelledby="studies-title">
        <div className="section__head">
          <h2 id="studies-title" className="section__title" data-anim="blur">
            Three <em>studies.</em>
          </h2>
          <p className="section__lede" data-anim="up" data-delay="100">
            The emblem explored in three steps, from loose points to a recognisable identity.
          </p>
        </div>
        <ol className={w.caseStudies} data-stagger="130">
          {project.studies.map((study) => (
            <li key={study.id} className="glow-shell" data-anim="scale">
              <div className="glow-inner" data-spotlight="flat">
                <figure className={w.caseFigure}>
                  <div className={w.caseArt}>
                    <StudyArt id={study.id} label={studyLabel(study)} />
                  </div>
                  <figcaption>
                    <span className="mono">
                      {study.title} — {study.figure}
                    </span>
                    <span>{study.caption}</span>
                  </figcaption>
                </figure>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <CtaBand
        title="Want a brand with"
        accent="a point of view?"
        text="Tell us what you’re building and we’ll explore the right starting point."
        cta="Start your own project"
      />
    </div>
  );
}
