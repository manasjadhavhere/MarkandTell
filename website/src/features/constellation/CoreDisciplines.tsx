"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type CoreCard = {
  tone: "coral" | "lime" | "indigo";
  tag: string;
  title: string;
  body: string;
  href: string;
};

const CORE_CARDS: CoreCard[] = [
  {
    tone: "coral",
    tag: "01 / Core Discipline",
    title: "Brand Strategy & Identity",
    body: "Clarity creates confidence. We help businesses define what they stand for, who they speak to and how they should show up through positioning, messaging and visual identity.",
    href: "/services#brand-strategy-identity",
  },
  {
    tone: "lime",
    tag: "02 / Core Discipline",
    title: "Creative & Content Production",
    body: "Make the idea impossible to overlook. We turn stories and strategies into graphic design, copywriting, motion and campaign creatives built to stay recognisable across formats.",
    href: "/services#creative-content-production",
  },
  {
    tone: "indigo",
    tag: "03 / Core Discipline",
    title: "Digital & Integrated Campaigns",
    body: "Turn attention into opportunity. From websites and SEO to social media, email and performance marketing, we connect every touchpoint around measurable business objectives.",
    href: "/services#integrated-marketing-campaigns",
  },
];

export function CoreDisciplines() {
  const [activeIdx, setActiveIdx] = useState(1);
  const [isPaused, setIsPaused] = useState(false);
  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduced.matches || isPaused) return;

    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % CORE_CARDS.length);
    }, 3000);

    return () => window.clearInterval(timer);
  }, [isPaused]);

  return (
    <section
      className="cn-core-section"
      aria-labelledby="core-disciplines-title"
      data-core-disciplines
    >
      <div className="wrap cn-core-head">
        <h2 id="core-disciplines-title" className="cn-core-heading" data-anim="blur">
          <span className="cn-core-heading__3d">Core Discipline</span>
        </h2>
      </div>

      <div
        className="cn-core-stage"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => {
          setIsPaused(false);
          setFlippedIdx(null);
        }}
      >
        {CORE_CARDS.map((card, index) => {
          // Relative slot in {-1 (left), 0 (center), +1 (right)}
          const rawDiff = (index - activeIdx + CORE_CARDS.length) % CORE_CARDS.length;
          const slot = rawDiff === 0 ? "center" : rawDiff === 1 ? "right" : "left";
          const isFlipped = flippedIdx === index;

          return (
            <div
              key={card.title}
              className={`cn-core-slot cn-core-slot--${slot}`}
              data-core-card={index}
              data-core-slot={slot}
              data-tone={card.tone}
            >
              <div
                className={`cn-core-flip${isFlipped ? " is-flipped" : ""}`}
                onClick={() => {
                  if (slot !== "center") {
                    setActiveIdx(index);
                    setFlippedIdx(null);
                  } else {
                    setFlippedIdx((prev) => (prev === index ? null : index));
                  }
                }}
              >
                <div className="cn-core-flip-inner">
                  {/* Front face: Darker shade + subtle glowing wave + centered text only */}
                  <div className={`cn-core-face cn-core-front cn-core-tone--${card.tone}`}>
                    <div className="cn-core-wave" aria-hidden="true" />
                    <div className="cn-core-wave cn-core-wave--alt" aria-hidden="true" />
                    <div className="cn-core-front__center">
                      <h3>{card.title}</h3>
                    </div>
                  </div>

                  {/* Back face: Revealed on hover (or tap) with full info */}
                  <div className={`cn-core-face cn-core-back cn-core-tone--${card.tone}`}>
                    <div className="cn-core-wave" aria-hidden="true" />
                    <div className="cn-core-back__head">
                      <span className="cn-core-tag">{card.tag}</span>
                    </div>
                    <div className="cn-core-back__body">
                      <h4>{card.title}</h4>
                      <p>{card.body}</p>
                    </div>
                    <div className="cn-core-back__foot">
                      <Link
                        href={card.href}
                        className="cn-core-cta"
                        onClick={(e) => e.stopPropagation()}
                      >
                        More Details <span aria-hidden="true">→</span>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
