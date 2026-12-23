import type { Metadata } from "next";
import { CtaBand } from "@/components/CtaBand";
import { MethodTimeline } from "@/components/MethodTimeline";
import { PageHero } from "@/components/PageHero";
import { method, nameMeaning, whyUs } from "@/content/about";
import { SectionMotion } from "@/features/constellation/SectionMotion";
import { ThreePromisesSection } from "@/features/constellation/ThreePromisesSection";
import s from "@/components/page.module.css";
import aboutStyles from "./about.module.css";

export const metadata: Metadata = {
  title: "About",
  description:
    "MarkandTell is an independent creative and digital marketing agency in Mumbai. Meet the thinking behind the making: our name, our promise and the MarkandTell Method.",
  alternates: { canonical: "/about" },
};

export default function AboutPage() {
  return (
    <div className="page">
      <PageHero
        eyebrow="About"
        title="We are the thinking"
        accent="behind the making."
        variant="prism"
        lede="MarkandTell is an independent creative and digital marketing agency based in Mumbai. We believe brands become memorable when the right strategy meets the right story, expressed with clarity and creative conviction."
      />

      <section className={`section ${aboutStyles.nameSection}`} aria-labelledby="name-title">
        <div className="wrap">
          <div className={aboutStyles.nameHead}>
            <div data-anim="blur">
              <p className="overline mono">The meaning behind our name</p>
              <h2 id="name-title" className="section__title" style={{ marginTop: 18 }}>
                Make your MARK. <em>TELL your story.</em>
              </h2>
            </div>
            <p className={`section__lede ${aboutStyles.nameLede}`} data-anim="up" data-delay="100">
              Together, they form the philosophy behind everything we create: We Build, You Grow, They
              Notice.
            </p>
          </div>

          <dl className={aboutStyles.nameGrid}>
          {nameMeaning.map((part, index) => {
            const isMark = index === 0;
            return (
              <div
                key={part.word}
                className={`${aboutStyles.nameCard} ${isMark ? aboutStyles.nameCardMark : aboutStyles.nameCardTell}`}
                data-anim={isMark ? "left" : "right"}
                data-delay={String(index * 120)}
                data-spotlight="flat"
              >
                <div className={aboutStyles.nameInner}>
                  <div className={aboutStyles.nameCopyCol}>
                    <dt className={isMark ? aboutStyles.wordMark : aboutStyles.wordTell}>{part.word}</dt>
                    <dd className={aboutStyles.nameDescWrap}>
                      <p className={aboutStyles.nameDesc}>{part.text}</p>
                    </dd>
                  </div>

                  <div className={aboutStyles.nameVisual} aria-hidden="true">
                    {isMark ? (
                      <svg viewBox="0 0 180 180" fill="none" className={aboutStyles.nameSvg}>
                        <defs>
                          <linearGradient id="about-mark-grad" x1="30" y1="30" x2="150" y2="150" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#eb9191" />
                            <stop offset="55%" stopColor="#e66464" />
                            <stop offset="100%" stopColor="#c8ec85" />
                          </linearGradient>
                        </defs>
                        <circle
                          cx="90"
                          cy="90"
                          r="74"
                          stroke="#eb9191"
                          strokeOpacity="0.28"
                          strokeWidth="1.2"
                          strokeDasharray="4 6"
                          className={aboutStyles.svgSpinSlow}
                        />
                        <circle
                          cx="90"
                          cy="90"
                          r="54"
                          stroke="#ffffff"
                          strokeOpacity="0.16"
                          strokeWidth="1"
                          strokeDasharray="2 7"
                          className={aboutStyles.svgSpinRev}
                        />
                        <g className={aboutStyles.svgFloat}>
                          <polygon
                            points="90,42 134,120 46,120"
                            fill="#eb9191"
                            fillOpacity="0.12"
                            stroke="url(#about-mark-grad)"
                            strokeWidth="2.2"
                            strokeLinejoin="round"
                          />
                          <polygon
                            points="90,64 114,108 66,108"
                            fill="#c8ec85"
                            fillOpacity="0.08"
                            stroke="#ffffff"
                            strokeOpacity="0.45"
                            strokeWidth="1.2"
                            strokeLinejoin="round"
                          />
                          <circle cx="90" cy="42" r="5" fill="#eb9191" className={aboutStyles.svgNodePulse} />
                          <circle cx="46" cy="120" r="5" fill="#828ef5" className={aboutStyles.svgNodePulseAlt} />
                          <circle cx="134" cy="120" r="5" fill="#c8ec85" className={aboutStyles.svgNodePulse} />
                        </g>
                      </svg>
                    ) : (
                      <svg viewBox="0 0 180 180" fill="none" className={aboutStyles.nameSvg}>
                        <defs>
                          <linearGradient id="about-tell-grad" x1="25" y1="35" x2="155" y2="145" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#828ef5" />
                            <stop offset="100%" stopColor="#c8ec85" />
                          </linearGradient>
                        </defs>
                        <g className={aboutStyles.svgFloatAlt}>
                          <rect
                            x="28"
                            y="50"
                            width="84"
                            height="64"
                            rx="14"
                            fill="#828ef5"
                            fillOpacity="0.12"
                            stroke="#828ef5"
                            strokeWidth="1.8"
                          />
                          <path
                            d="M44 72H96"
                            stroke="#ffffff"
                            strokeOpacity="0.88"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            className={aboutStyles.svgBar1}
                          />
                          <path
                            d="M44 84H88"
                            stroke="#828ef5"
                            strokeOpacity="0.85"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            className={aboutStyles.svgBar2}
                          />
                          <path
                            d="M44 96H74"
                            stroke="#c8ec85"
                            strokeOpacity="0.9"
                            strokeWidth="2.4"
                            strokeLinecap="round"
                            className={aboutStyles.svgBar3}
                          />
                        </g>
                        <path
                          d="M124 66C136 76 136 94 124 104"
                          stroke="url(#about-tell-grad)"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          className={aboutStyles.svgWave1}
                        />
                        <path
                          d="M138 54C155 70 155 100 138 116"
                          stroke="#c8ec85"
                          strokeOpacity="0.78"
                          strokeWidth="2"
                          strokeLinecap="round"
                          className={aboutStyles.svgWave2}
                        />
                        <path
                          d="M151 43C172 65 172 105 151 127"
                          stroke="#828ef5"
                          strokeOpacity="0.52"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          className={aboutStyles.svgWave3}
                        />
                      </svg>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
          </dl>
        </div>
      </section>

      <ThreePromisesSection variant="about" />

      <section className={`section ${aboutStyles.beliefsSection}`} aria-label="Our values">
        <div className="wrap">
          <div className={aboutStyles.beliefsCenter}>
            <p className={`section__lede ${aboutStyles.beliefsCopy}`} data-anim="up">
              We put strategy before execution, creativity before convention and meaningful outcomes
              before vanity metrics. We believe honest communication, curiosity and continuous
              improvement are essential to building long-term brands.
            </p>
            <ul
              className={`${s.tags} ${aboutStyles.beliefsTags}`}
              aria-label="What sets us apart"
              data-stagger="65"
            >
              {whyUs.map((item) => (
                <li key={item} data-anim="scale">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="method" className={`section ${aboutStyles.methodSection}`} aria-labelledby="method-title">
        <div className="wrap">
          <div className="section__head">
            <div data-anim="blur">
              <p className="overline mono">Our approach</p>
              <h2 id="method-title" className="section__title" style={{ marginTop: 24 }}>
                The MarkandTell <em>Method.</em>
              </h2>
            </div>
            <p className="section__lede" data-anim="up" data-delay="100">
              Great work doesn’t happen by accident. Eight steps connect market research, strategic
              direction, creative execution and continuous learning, because the strongest ideas are the
              ones built on the right questions.
            </p>
          </div>
          <MethodTimeline steps={method} />
        </div>
      </section>

      <CtaBand
        title="Let’s build"
        accent="something together."
        text="Whether you’re building something new or ready for your next chapter, tell us what you have in mind."
        cta="Let’s build something together"
      />
      <SectionMotion />
    </div>
  );
}
