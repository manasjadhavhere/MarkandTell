import type { Metadata } from "next";
import { CardVector, type CardVectorKind } from "@/components/CardVector";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { method, nameMeaning, promise, whyUs } from "@/content/about";
import s from "@/components/page.module.css";

export const metadata: Metadata = {
  title: "About",
  description:
    "MarkandTell is an independent creative and digital marketing agency in Mumbai. Meet the thinking behind the making: our name, our promise and the MarkandTell Method.",
  alternates: { canonical: "/about" },
};

const STEP_ACCENTS = ["#eb9191", "#c8ec85", "#828ef5", "#e66464"] as const;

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

      <section className="section" aria-labelledby="name-title">
        <div className="section__head">
          <div data-anim="blur">
            <p className="overline mono">The meaning behind our name</p>
            <h2 id="name-title" className="section__title" style={{ marginTop: 24 }}>
              Make your MARK. <em>TELL your story.</em>
            </h2>
          </div>
          <p className="section__lede" data-anim="up" data-delay="100">
            Together, they form the philosophy behind everything we create: We Build, You Grow, They
            Notice.
          </p>
        </div>
        <dl className={s.cols2}>
          {nameMeaning.map((part, index) => {
            const accent = index === 0 ? "#eb9191" : "#828ef5";
            return (
              <div
                key={part.word}
                className="glow-shell"
                data-anim={index === 0 ? "left" : "right"}
                data-delay={String(index * 120)}
              >
                <div className={`glow-inner ${s.industryCard}`} data-spotlight="flat">
                  <div className={s.cardDots} aria-hidden="true">
                    <svg viewBox="0 0 120 120" fill="none">
                      <circle cx="60" cy="60" r="50" stroke={accent} strokeWidth="1" strokeDasharray="2 6" />
                      <circle cx="60" cy="60" r="30" stroke={accent} strokeWidth="1" strokeDasharray="2 5" />
                    </svg>
                  </div>
                  <div className={s.industryBody}>
                    <dt className={s.big}>{part.word}</dt>
                    <dd>
                      <p className={s.cardCopy}>{part.text}</p>
                    </dd>
                  </div>
                  <div className={s.industryArt}>
                    <CardVector kind={(index === 0 ? "mark" : "tell") as CardVectorKind} />
                  </div>
                </div>
              </div>
            );
          })}
        </dl>
      </section>

      <section className="section" aria-labelledby="promise-title">
        <div className="section__head">
          <div data-anim="blur">
            <p className="overline mono">Our brand philosophy</p>
            <h2 id="promise-title" className="section__title" style={{ marginTop: 24 }}>
              Three promises. <em>One ambition.</em>
            </h2>
          </div>
        </div>
        <ul className={s.cols3} data-stagger="120">
          {promise.map((item, idx) => (
            <li
              key={item.verb}
              className={`${s.accentCard} ${s[`accentCard--${idx}`]}`}
              data-anim="up"
            >
              <div className={s.cardDots} aria-hidden="true">
                <svg viewBox="0 0 120 120" fill="none">
                  <circle cx="60" cy="60" r="50" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 6" />
                  <circle cx="60" cy="60" r="30" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 5" />
                </svg>
              </div>
              <div className={s.accentArt}>
                <CardVector kind={item.verb.toLowerCase() as CardVectorKind} />
              </div>
              <span className="mono">0{idx + 1} / Promise</span>
              <h3 className={s.cardTitle}>{item.verb}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="beliefs-title">
        <div className="section__head">
          <h2 id="beliefs-title" className="section__title" data-line-group>
            <span data-line-reveal>Think deeper.</span>{" "}
            <span data-line-reveal>Create better.</span>{" "}
            <span data-line-reveal>
              <em>Keep learning.</em>
            </span>
          </h2>
          <div>
            <p className="section__lede" data-anim="up">
              We put strategy before execution, creativity before convention and meaningful outcomes
              before vanity metrics. We believe honest communication, curiosity and continuous
              improvement are essential to building long-term brands.
            </p>
            <ul className={s.tags} style={{ marginTop: 24 }} aria-label="What sets us apart" data-stagger="65">
              {whyUs.map((item) => (
                <li key={item} data-anim="scale">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section id="method" className="section" aria-labelledby="method-title">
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
        <ol className={s.cols2} data-stagger="65">
          {method.map((step, index) => {
            const accent = STEP_ACCENTS[index % STEP_ACCENTS.length];
            return (
              <li key={`${step.letter}-${index}`} className="glow-shell" data-anim="up">
                <div className={`glow-inner ${s.cardRich}`} data-spotlight="flat">
                  <div className={s.cardDots} aria-hidden="true">
                    <svg viewBox="0 0 120 120" fill="none">
                      <circle cx="60" cy="60" r="46" stroke={accent} strokeWidth="1" strokeDasharray="2 6" />
                    </svg>
                  </div>
                  <span className={s.sectorPill} style={{ borderColor: accent, color: accent }}>
                    Step 0{index + 1}
                  </span>
                  <span className={s.big} aria-hidden="true">
                    {step.letter}
                  </span>
                  <h3 className={s.cardTitle}>
                    <span className="visually-hidden">{step.letter} — </span>
                    {step.title}
                  </h3>
                  <p className={s.cardCopy}>{step.text}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      <CtaBand
        title="Let’s build"
        accent="something together."
        text="Whether you’re building something new or ready for your next chapter, tell us what you have in mind."
        cta="Let’s build something together"
      />
    </div>
  );
}
