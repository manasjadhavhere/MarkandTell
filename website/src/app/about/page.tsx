import type { Metadata } from "next";
import Link from "next/link";
import { CardVector, type CardVectorKind } from "@/components/CardVector";
import { CtaBand } from "@/components/CtaBand";
import { MethodTimeline } from "@/components/MethodTimeline";
import { PageHero } from "@/components/PageHero";
import { method, nameMeaning, promise, whyUs } from "@/content/about";
import s from "@/components/page.module.css";
import a from "./about.module.css";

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
          <p className="section__lede" data-anim="up" data-delay="100">
            Make your mark through clarity. Tell your story with conviction. Every piece of our
            work connects strategy, craft, and measurable attention.
          </p>
        </div>

        <div className={a.bento} data-stagger="80">
          {/* Tile 1 (Top-Left wide): Brand Lens */}
          <div className={`${a.tile} ${a.tileLens}`} data-anim="scale">
            <div className={a.wave} aria-hidden="true" />
            <div className={a.microTop}>
              <span className={a.microDots} aria-hidden="true">
                <span style={{ background: "#eb9191" }} />
                <span style={{ background: "#c8ec85" }} />
                <span style={{ background: "#828ef5" }} />
              </span>
              <span className={a.microBadge}>MarkandTell · Mumbai</span>
            </div>
            <div className={a.searchPill}>
              <span aria-hidden="true">✦</span>
              <span>Where strategy meets story &amp; creative conviction</span>
            </div>
          </div>

          {/* Tile 2 (Left tall): 01 We Build. */}
          <article className={`${a.tile} ${a.tileBuild}`} data-anim="up">
            <div className={a.wave} aria-hidden="true" />
            <div className={a.microTabs} aria-hidden="true">
              <span className={a.microTabsActive}>Identity</span>
              <span>Story</span>
              <span>Strategy</span>
            </div>
            <div className={a.tileBody}>
              <span className={a.kicker}>01 / Promise</span>
              <h3 className={a.verb}>{promise[0].verb}</h3>
              <p className={a.copy}>{promise[0].text}</p>
            </div>
          </article>

          {/* Tile 3 (Center): 02 You Grow. */}
          <article className={`${a.tile} ${a.tileGrow}`} data-anim="scale">
            <div className={a.wave} aria-hidden="true" />
            <div className={a.microTop}>
              <span className={a.microDots} aria-hidden="true">
                <span style={{ background: "rgb(255 255 255 / 0.35)" }} />
                <span style={{ background: "#c8ec85" }} />
                <span style={{ background: "rgb(255 255 255 / 0.35)" }} />
              </span>
              <span className={a.microBadge}>2 / 3</span>
            </div>
            <div className={a.tileBody}>
              <span className={a.kicker}>02 / Promise</span>
              <h3 className={a.verb}>{promise[1].verb}</h3>
              <p className={a.copy}>{promise[1].text}</p>
            </div>
          </article>

          {/* Tile 4 (Right tall): 03 They Notice. */}
          <article className={`${a.tile} ${a.tileNotice}`} data-anim="right">
            <div className={a.wave} aria-hidden="true" />
            <div className={a.storyBars} aria-hidden="true">
              <span />
              <span />
              <span />
            </div>
            <div className={a.tileBody}>
              <span className={a.kicker}>03 / Promise</span>
              <h3 className={a.verb}>{promise[2].verb}</h3>
              <p className={a.copy}>{promise[2].text}</p>
            </div>
          </article>

          {/* Tile 5 (Bottom-Right wide): Brand Unity */}
          <div className={`${a.tile} ${a.tileUnity}`} data-anim="up">
            <div className={a.wave} aria-hidden="true" />
            <div className={a.unityCopy}>
              <span className={a.kicker}>The MarkandTell Standard</span>
              <h3 className={a.unityTitle}>Strategy first. Craft always. Memorable forever.</h3>
              <p className={a.unitySub}>
                Independent creative &amp; digital marketing built around your business.
              </p>
            </div>
            <Link href="/work" className={a.unityCta}>
              See our work <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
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
        <MethodTimeline steps={method} />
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
