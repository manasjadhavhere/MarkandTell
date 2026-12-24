import Link from "next/link";
import { CoreDisciplines } from "./CoreDisciplines";
import { ThreePromisesSection } from "./ThreePromisesSection";
import { EmblemSolid } from "@/components/Emblem";
import { StudyArt, studyLabel } from "@/components/StudyArt";
import { DisclosureList } from "@/components/Disclosure";
import { EnquiryForm } from "@/components/EnquiryForm";
import { getProject } from "@/content/projects";
import { homeCapabilities, services } from "@/content/services";
import { isDeliveryEnabled } from "@/lib/enquiries/config";

export function HomeCapabilitiesStack() {
  return <CoreDisciplines />;
}

const DISCIPLINE_CARDS: {
  badge: string;
  theme: "periwinkle" | "lime" | "coral" | "amber" | "aqua" | "emerald" | "orchid" | "gold";
  image: string;
  mobImage: string;
}[] = [
  { badge: "01 · Strategy", theme: "periwinkle", image: "/cards/01-brand-strategy.webp", mobImage: "/cards/mob/01-brand-strategy.webp" },
  { badge: "02 · Social", theme: "lime", image: "/cards/02-social-media.webp", mobImage: "/cards/mob/02-social-media.webp" },
  { badge: "03 · Creative", theme: "coral", image: "/cards/03-creative-production.webp", mobImage: "/cards/mob/03-creative-production.webp" },
  { badge: "04 · Growth", theme: "amber", image: "/cards/04-performance-marketing.webp", mobImage: "/cards/mob/04-performance-marketing.webp" },
  { badge: "05 · Digital", theme: "aqua", image: "/cards/05-website-digital.webp", mobImage: "/cards/mob/05-website-digital.webp" },
  { badge: "06 · Search", theme: "emerald", image: "/cards/06-seo.webp", mobImage: "/cards/mob/06-seo.webp" },
  { badge: "07 · Automation", theme: "orchid", image: "/cards/07-email-automation.webp", mobImage: "/cards/mob/07-email-automation.webp" },
  { badge: "08 · Campaigns", theme: "gold", image: "/cards/08-integrated-campaigns.webp", mobImage: "/cards/mob/08-integrated-campaigns.webp" },
];

export function HomeDisciplinesAndPromise() {
  return (
    <>
      <section
        className="cn-disciplines"
        aria-labelledby="disciplines-title"
        data-disciplines-track
      >
        <div className="cn-disciplines__sticky" data-disciplines-sticky>
          <div className="wrap cn-disciplines__head-wrap">
            <h2 id="disciplines-title" className="cn-disciplines__title" data-anim="blur">
              Eight disciplines shaped around <em className="gradient-warm">clear thinking</em> and{" "}
              <em className="gradient-cool">creative conviction.</em>
            </h2>
          </div>

          <div className="cn-ring-viewport">
            <ul className="cn-ring-stage" data-discipline-grid>
              {services.map((service, index) => {
                const meta = DISCIPLINE_CARDS[index];
                return (
                  <li
                    key={service.slug}
                    className="cn-ring-item"
                    data-discipline-card={index}
                    data-center={index === 0 ? "true" : "false"}
                    data-theme={meta.theme}
                  >
                    <div className="cn-flip-card" data-flip-card>
                      <div className="cn-flip-inner">
                        {/* Front face: Collector notch + full-bleed vector-3D art */}
                        <div className="cn-flip-face cn-flip-front">
                          <span className="cn-notch-tab">{meta.badge}</span>
                          <picture>
                            <source media="(max-width: 680px)" srcSet={meta.mobImage} type="image/webp" />
                            <img
                              src={meta.image}
                              alt=""
                              aria-hidden="true"
                              className="cn-collector-art"
                              loading={index < 2 ? "eager" : "lazy"}
                              decoding="async"
                            />
                          </picture>
                          <div className="cn-collector-shade" aria-hidden="true" />
                          <div className="cn-collector-copy">
                            <h3>{service.name}</h3>
                            <p className="cn-collector-hook">{service.headline}</p>
                            <div className="cn-collector-hint mono" aria-hidden="true">
                              <span>Hover to flip</span>
                              <span>↻</span>
                            </div>
                          </div>
                        </div>

                        {/* Back face: 180-deg 3D hover flip dossier */}
                        <div className="cn-flip-face cn-flip-back">
                          <span className="cn-notch-tab">{meta.badge}</span>
                          <div className="cn-flip-back__body">
                            <span className="mono cn-flip-back__kicker">
                              Discipline {service.number} / 08
                            </span>
                            <h4>{service.name}</h4>
                            <p>{service.summary}</p>
                            <ul className="cn-flip-tags" aria-label={`${service.name} capabilities`}>
                              {service.capabilities.slice(0, 3).map((cap) => (
                                <li key={cap}>{cap}</li>
                              ))}
                            </ul>
                          </div>
                          <Link href={`/services#${service.slug}`} className="cn-collector-cta">
                            <span>Explore Discipline</span>
                            <span aria-hidden="true">→</span>
                          </Link>
                        </div>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          <div className="wrap cn-ring-hud" aria-hidden="true">
            <div className="cn-ring-dots">
              {services.map((service, idx) => (
                <span
                  key={service.slug}
                  className="cn-ring-dot"
                  data-ring-dot={idx}
                  data-active={idx === 0 ? "true" : "false"}
                />
              ))}
            </div>
            <span className="mono cn-ring-counter" data-ring-counter>
              01 / 08 · {services[0].name}
            </span>
          </div>
        </div>
      </section>

      <ThreePromisesSection variant="home" />
    </>
  );
}

export function HomeWork() {
  const project = getProject("markandtell");
  if (!project) return null;

  return (
    <section id="work" className="cn-work" aria-labelledby="work-title">
      <div className="wrap">
        <div className="cn-work__head">
          <div>
            <span className="overline mono" data-anim="up">
              Selected work · Self-initiated identity study
            </span>
            <h2 id="work-title" data-anim="blur" data-delay="70">
              {project.title}
            </h2>
          </div>
          <div className="cn-work__cta" data-anim="up" data-delay="120">
            <Link href={`/work/${project.slug}`} className="btn">
              Explore the concept <span className="btn-dot" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <p className="cn-work__lede" data-anim="up" data-delay="100">
          {project.concept[0]}
        </p>

        <div className="cn-work-rows" data-stagger="90">
          {project.studies.map((study, index) => (
            <details key={study.id} className="cn-work-row" open={index === 0} data-anim="up">
              <summary>
                <span className="cn-work-row__fig mono">{study.figure}</span>
                <span className="cn-work-row__name">{study.title}</span>
                <span className="cn-work-row__toggle mono">
                  <span className="cn-toggle-open">Read</span>
                  <span className="cn-toggle-close">Close</span>
                  <span aria-hidden="true">▾</span>
                </span>
              </summary>
              <div className="cn-work-row__panel">
                <figure className="cn-work-row__art">
                  <StudyArt id={study.id} label={studyLabel(study)} />
                </figure>
                <div className="cn-work-row__copy">
                  <p className="mono">Identity study · {study.figure}</p>
                  <p className="cn-work-row__caption">{study.caption}</p>
                  <Link className="link-under" href={`/work/${project.slug}`}>
                    Read the full identity case <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </div>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeManifestoQuote() {
  return (
    <section className="cn-quote" aria-label="Agency manifesto">
      <div className="wrap">
        <blockquote className="cn-quote__text" data-line-group>
          <span data-line-reveal>The world doesn’t need more noise.</span>{" "}
          <span data-line-reveal>It needs more meaning.</span>{" "}
          <span data-line-reveal>We question before we create,</span>{" "}
          <span data-line-reveal>
            <em>making the thinking as important as the making.</em>
          </span>
        </blockquote>

        <div className="cn-quote__author" data-anim="up">
          <span className="cn-quote__avatar" aria-hidden="true">
            <EmblemSolid />
          </span>
          <div>
            <strong>MarkandTell</strong>
            <span className="mono">Independent Agency · Mumbai, India</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomeStudio() {
  return (
    <section id="studio" className="cn-studio" aria-labelledby="studio-title">
      <div className="wrap cn-studio__grid">
        <div className="cn-studio__left">
          <span className="overline mono" data-anim="up">
            The studio
          </span>
          <h2 id="studio-title" data-anim="blur" data-delay="70">
            We are the thinking behind the making.
          </h2>
          <p className="cn-blurb" data-anim="up" data-delay="120">
            We’re MarkandTell, an independent creative and digital marketing agency in Mumbai. We
            help businesses define who they are, what they have to say and how to reach their
            audience.
          </p>
          <div className="cn-studio__actions" data-anim="up" data-delay="170">
            <Link className="btn" href="/about">
              About the studio <span className="btn-dot" aria-hidden="true" />
            </Link>
            <Link className="link-under" href="/about#method">
              The MarkandTell method <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>

        <div className="cn-studio__right" data-anim="up" data-delay="110">
          <DisclosureList
            openFirst
            items={homeCapabilities.map((item) => ({
              title: item.title,
              body: item.body,
              href: item.href,
              linkLabel: "See the service",
            }))}
          />
          <p className="cn-studio__all">
            <Link className="link-under" href="/services">
              See all eight services <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
}

export function HomeContact() {
  return (
    <section id="contact" className="cn-contact" aria-labelledby="contact-title">
      <div className="wrap cn-contact__grid">
        <div>
          <span className="overline mono" data-anim="up">
            Start a project
          </span>
          <h2 id="contact-title" data-anim="blur" data-delay="80">
            Tell us what you’re <em>building.</em>
          </h2>
          <p data-anim="up" data-delay="140">
            Every brand has a next chapter. Share a brief note here or open the full enquiry page.
          </p>
          <p className="cn-contact__more" data-anim="up" data-delay="200">
            <Link className="link-under" href="/contact">
              Open full enquiry form <span aria-hidden="true">→</span>
            </Link>
          </p>
        </div>
        <div className="glow-shell" data-anim="up" data-delay="140">
          <div className="glow-inner">
            <EnquiryForm compact deliveryEnabled={isDeliveryEnabled()} />
          </div>
        </div>
      </div>
    </section>
  );
}
