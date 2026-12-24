import Link from "next/link";
import { promise } from "@/content/about";
import "./constellation.css";

const PROMISE_CARDS: {
  badge: string;
  theme: "lime" | "coral" | "amber";
  image: string;
  mobImage: string;
}[] = [
  { badge: "01 · Build", theme: "lime", image: "/cards/brand_philosophy/we-build.webp", mobImage: "/cards/brand_philosophy/mob/we-build.webp" },
  { badge: "02 · Grow", theme: "coral", image: "/cards/brand_philosophy/you-grow.webp", mobImage: "/cards/brand_philosophy/mob/you-grow.webp" },
  { badge: "03 · Notice", theme: "amber", image: "/cards/brand_philosophy/they-notice.webp", mobImage: "/cards/brand_philosophy/mob/they-notice.webp" },
];

type ThreePromisesProps = {
  variant?: "home" | "about";
};

export function ThreePromisesSection({ variant = "home" }: ThreePromisesProps) {
  const isAbout = variant === "about";
  const headingId = isAbout ? "promise-title" : "promises-title";
  const sectionId = isAbout ? "philosophy" : "promises";

  return (
    <section
      className="cn-promises-track"
      id={sectionId}
      aria-labelledby={headingId}
      data-promises-track
    >
      <div className="cn-figures__sticky" data-promises-sticky>
        <div className="wrap">
          <div className="cn-figures">
            <div className="cn-figures__head">
              <div>
                {isAbout && (
                  <p className="overline mono" style={{ marginBottom: 14 }}>
                    Our brand philosophy
                  </p>
                )}
                <h2 id={headingId} data-anim="blur">
                  Three promises. <span className="gradient-warm">One ambition.</span>
                </h2>
              </div>
              <div className="cn-figures__right" data-anim="up" data-delay="100">
                <p>
                  MarkandTell brings strategy, storytelling, design and digital marketing together
                  in Mumbai to help ambitious businesses earn attention and stay memorable.
                </p>
                <Link href={isAbout ? "/services" : "/about"} className="btn">
                  {isAbout ? "Explore our services" : "Get to know us"}{" "}
                  <span className="btn-dot" aria-hidden="true" />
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
                          <picture>
                            <source media="(max-width: 680px)" srcSet={meta.mobImage} type="image/webp" />
                            <img
                              src={meta.image}
                              alt=""
                              aria-hidden="true"
                              className="cn-collector-art"
                              loading={idx === 0 ? "eager" : "lazy"}
                              decoding="async"
                            />
                          </picture>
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
                          <Link href={isAbout ? "/services" : "/about"} className="cn-collector-cta">
                            <span>{isAbout ? "Explore services" : "Get to know us"}</span>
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
  );
}
