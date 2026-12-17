import Link from "next/link";
import { CardVector, type CardVectorKind } from "@/components/CardVector";
import { EmblemSolid } from "@/components/Emblem";
import { StudyArt, studyLabel } from "@/components/StudyArt";
import { DisclosureList } from "@/components/Disclosure";
import { EnquiryForm } from "@/components/EnquiryForm";
import { promise } from "@/content/about";
import { getProject } from "@/content/projects";
import { homeCapabilities, services } from "@/content/services";
import { isDeliveryEnabled } from "@/lib/enquiries/config";

const STACK_CARDS: {
  tone: "coral" | "lime" | "indigo";
  tag: string;
  title: string;
  body: string;
  href: string;
  vector: CardVectorKind;
}[] = [
  {
    tone: "coral",
    tag: "01 / Core Discipline",
    title: "Brand Strategy & Identity",
    body: "Clarity creates confidence. We help businesses define what they stand for, who they speak to and how they should show up through positioning, messaging and visual identity.",
    href: "/services#brand-strategy-identity",
    vector: "brand-strategy-identity",
  },
  {
    tone: "lime",
    tag: "02 / Core Discipline",
    title: "Creative & Content Production",
    body: "Make the idea impossible to overlook. We turn stories and strategies into graphic design, copywriting, motion and campaign creatives built to stay recognisable across formats.",
    href: "/services#creative-content-production",
    vector: "creative-content-production",
  },
  {
    tone: "indigo",
    tag: "03 / Core Discipline",
    title: "Digital & Integrated Campaigns",
    body: "Turn attention into opportunity. From websites and SEO to social media, email and performance marketing, we connect every touchpoint around measurable business objectives.",
    href: "/services#integrated-marketing-campaigns",
    vector: "integrated-marketing-campaigns",
  },
];

export function HomeCapabilitiesStack() {
  return (
    <section className="cn-stack-section" aria-label="Featured capabilities">
      <div className="cn-stack-list">
        {STACK_CARDS.map((card, index) => (
          <article
            key={card.title}
            className={`cn-stack-card cn-stack-card--${card.tone}`}
            data-stack-card={index}
          >
            <div className="cn-stack-card__dots" aria-hidden="true">
              <svg viewBox="0 0 180 180" fill="none">
                <circle cx="90" cy="90" r="76" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 7" />
                <circle cx="90" cy="90" r="52" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 6" />
                <circle cx="90" cy="90" r="28" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 5" />
              </svg>
            </div>

            <div className="cn-stack-card__head">
              <span className="cn-stack-tag">{card.tag}</span>
            </div>

            <div className="cn-stack-card__body">
              <div className="cn-stack-card__copy">
                <h2>{card.title}</h2>
                <p>{card.body}</p>
              </div>
              <div className="cn-stack-card__art">
                <CardVector kind={card.vector} />
              </div>
              <Link className="cn-circle-cta" href={card.href} aria-label={`More details about ${card.title}`}>
                <span>More</span>
                <span>Details</span>
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

const DISCIPLINE_CARDS: {
  badge: string;
  theme: "periwinkle" | "lime" | "coral" | "amber" | "aqua" | "emerald" | "orchid" | "gold";
  image: string;
}[] = [
  { badge: "01 · Strategy", theme: "periwinkle", image: "/cards/01-brand-strategy.jpg" },
  { badge: "02 · Social", theme: "lime", image: "/cards/02-social-media.jpg" },
  { badge: "03 · Creative", theme: "coral", image: "/cards/03-creative-production.jpg" },
  { badge: "04 · Growth", theme: "amber", image: "/cards/04-performance-marketing.jpg" },
  { badge: "05 · Digital", theme: "aqua", image: "/cards/05-website-digital.jpg" },
  { badge: "06 · Search", theme: "emerald", image: "/cards/06-seo.jpg" },
  { badge: "07 · Automation", theme: "orchid", image: "/cards/07-email-automation.jpg" },
  { badge: "08 · Campaigns", theme: "gold", image: "/cards/08-integrated-campaigns.jpg" },
];

const PROMISE_CARDS: {
  badge: string;
  theme: "lime" | "coral" | "amber";
  image: string;
}[] = [
  { badge: "01 · Build", theme: "lime", image: "/cards/promise-01-we-build.svg" },
  { badge: "02 · Grow", theme: "coral", image: "/cards/promise-02-you-grow.svg" },
  { badge: "03 · Notice", theme: "amber", image: "/cards/promise-03-they-notice.jpg" },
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
                    data-theme={meta.theme}
                  >
                    <div className="cn-flip-card" data-flip-card>
                      <div className="cn-flip-inner">
                        {/* Front face: Collector notch + full-bleed vector-3D art */}
                        <div className="cn-flip-face cn-flip-front">
                          <span className="cn-notch-tab">{meta.badge}</span>
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={meta.image}
                            alt=""
                            aria-hidden="true"
                            className="cn-collector-art"
                            loading="eager"
                            decoding="async"
                          />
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

      <section
        className="cn-promises-track"
        id="promises"
        aria-labelledby="promises-title"
        data-promises-track
      >
        <div className="cn-figures__sticky" data-promises-sticky>
          <div className="wrap">
            <div className="cn-figures">
              <div className="cn-figures__head">
                <h2 id="promises-title" data-anim="blur">
                  Three promises. <span className="gradient-warm">One ambition.</span>
                </h2>
                <div className="cn-figures__right" data-anim="up" data-delay="100">
                  <p>
                    MarkandTell brings strategy, storytelling, design and digital marketing together
                    in Mumbai to help ambitious businesses earn attention and stay memorable.
                  </p>
                  <Link href="/about" className="btn">
                    Get to know us <span className="btn-dot" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              <div className="cn-promises-progress" aria-hidden="true">
                <div className="cn-promises-progress__rail">
                  <span className="cn-promises-progress__fill" data-promises-fill />
                  <span className="cn-promises-progress__spark" data-promises-spark />
                </div>
                <div className="cn-promises-progress__pips">
                  {promise.map((item, idx) => (
                    <span
                      key={item.verb}
                      className="mono cn-promises-pip"
                      data-promise-pip={idx}
                      data-active={idx === 0 ? "true" : "false"}
                    >
                      0{idx + 1} · {item.verb.replace(/\.$/, "")}
                    </span>
                  ))}
                </div>
              </div>

              <ul className="cn-figures__grid" data-promises-grid>
                {promise.map((item, idx) => {
                  const meta = PROMISE_CARDS[idx];
                  return (
                    <li
                      key={item.verb}
                      className={`cn-figure cn-figure--${idx} cn-promise-collector`}
                      data-promise-card={idx}
                      data-theme={meta.theme}
                    >
                      <div className="cn-flip-card" data-flip-card>
                        <div className="cn-flip-inner">
                          {/* Front: Full-bleed collector illustration + Promise title */}
                          <div className="cn-flip-face cn-flip-front">
                            <span className="cn-notch-tab">{meta.badge}</span>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={meta.image}
                              alt=""
                              aria-hidden="true"
                              className="cn-collector-art"
                              loading="eager"
                              decoding="async"
                            />
                            <div className="cn-collector-shade" aria-hidden="true" />
                            <div className="cn-collector-copy">
                              <h3 className={idx === 1 ? "gradient-cool" : "gradient-warm"}>
                                {item.verb}
                              </h3>
                              <div className="cn-collector-hint mono" aria-hidden="true">
                                <span>Hover to read</span>
                                <span>↻</span>
                              </div>
                            </div>
                          </div>

                          {/* Back: Glowing progress bar + full Promise statement */}
                          <div className="cn-flip-face cn-flip-back">
                            <span className="cn-figure__line" aria-hidden="true" />
                            <span className="cn-notch-tab">{meta.badge}</span>
                            <div className="cn-flip-back__body">
                              <span className="mono cn-flip-back__kicker">
                                0{idx + 1} / Promise
                              </span>
                              <h4 className={idx === 1 ? "gradient-cool" : "gradient-warm"}>
                                {item.verb}
                              </h4>
                              <p className="cn-promise-back-copy">{item.text}</p>
                            </div>
                            <Link href="/about" className="cn-collector-cta">
                              <span>Get to know us</span>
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
          </div>
        </div>
      </section>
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
