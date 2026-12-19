"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { services } from "@/content/services";
import { REDUCED_QUERY } from "@/features/constellation/motionState";
import "./services-showcase.css";

const SERVICE_META = [
  { image: "/cards/01-brand-strategy.png", accent: "#7ea8ff", glow: "rgb(110 162 255 / 0.42)", soft: "rgb(82 134 245 / 0.22)", bgTint: "rgb(36 68 148 / 0.34)", score: "01" },
  { image: "/cards/02-social-media.jpg", accent: "#ff5c8a", glow: "rgb(255 72 118 / 0.44)", soft: "rgb(235 45 96 / 0.24)", bgTint: "rgb(148 22 56 / 0.36)", score: "02" },
  { image: "/cards/03-creative-production.jpg", accent: "#6aa8ff", glow: "rgb(86 152 255 / 0.44)", soft: "rgb(66 126 238 / 0.24)", bgTint: "rgb(28 62 138 / 0.36)", score: "03" },
  { image: "/cards/04-performance-marketing.jpg", accent: "#ffd15c", glow: "rgb(255 204 76 / 0.42)", soft: "rgb(240 176 48 / 0.22)", bgTint: "rgb(138 92 18 / 0.34)", score: "04" },
  { image: "/cards/05-website-digital.jpg", accent: "#67e8f9", glow: "rgb(72 224 248 / 0.42)", soft: "rgb(42 186 218 / 0.22)", bgTint: "rgb(18 98 124 / 0.34)", score: "05" },
  { image: "/cards/06-seo.jpg", accent: "#6ee7b7", glow: "rgb(78 224 168 / 0.42)", soft: "rgb(48 188 134 / 0.22)", bgTint: "rgb(16 102 74 / 0.34)", score: "06" },
  { image: "/cards/07-email-automation.jpg", accent: "#f0abfc", glow: "rgb(232 142 252 / 0.42)", soft: "rgb(198 106 232 / 0.22)", bgTint: "rgb(108 38 134 / 0.34)", score: "07" },
  { image: "/cards/08-integrated-campaigns.jpg", accent: "#fcd34d", glow: "rgb(252 204 68 / 0.42)", soft: "rgb(228 172 38 / 0.22)", bgTint: "rgb(132 94 18 / 0.34)", score: "08" },
];

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

export function ServicesShowcase() {
  const trackRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [flippedIdx, setFlippedIdx] = useState<number | null>(null);

  const scrollToService = (index: number) => {
    const track = trackRef.current;
    const sticky = stickyRef.current;
    if (!track || !sticky) return;
    const maxS = Math.max(1, track.offsetHeight - sticky.offsetHeight);
    const trackTop = track.getBoundingClientRect().top + (window.scrollY || 0);
    const targetP = index / Math.max(1, services.length - 1);
    window.scrollTo({ top: trackTop + maxS * targetP, behavior: "smooth" });
  };

  useEffect(() => {
    const reduced = matchMedia(REDUCED_QUERY);
    let raf = 0;
    let lastNow = 0;
    let smoothY = window.scrollY || 0;
    let trackTop = 0;
    let trackH = 1;
    let stickyH = 1;
    let maxScroll = 1;
    let stageW = 1200;
    let lastActive = -1;

    function measure() {
      const track = trackRef.current;
      const sticky = stickyRef.current;
      if (!track || !sticky) return;
      const sy = window.scrollY || 0;
      trackTop = track.getBoundingClientRect().top + sy;
      trackH = track.offsetHeight;
      stickyH = sticky.offsetHeight;
      maxScroll = Math.max(1, trackH - stickyH);
      stageW = sticky.clientWidth || window.innerWidth;
    }

    function applyFrame(sy: number) {
      const vh = window.innerHeight || 900;
      const topView = trackTop - sy;
      const bottomView = topView + trackH;

      // Full-page blur: blur SiteSky + PageHero + pill nav smoothly when scrolled into showcase
      const enterP = smooth((vh * 0.78 - topView) / (vh * 0.42));
      const exitP = smooth((vh * 0.92 - bottomView) / (vh * 0.35));
      const blurOpacity = reduced.matches ? 0 : clamp(enterP * (1 - exitP));
      if (curtainRef.current) {
        curtainRef.current.style.setProperty("--blur-p", blurOpacity.toFixed(3));
      }
      const blurStr = blurOpacity > 0.01 ? `blur(${(blurOpacity * 12).toFixed(1)}px)` : "";
      const sky = document.querySelector<HTMLElement>(".site-sky");
      const hero = document.querySelector<HTMLElement>(".page-hero");
      if (sky) sky.style.filter = blurStr;
      if (hero) hero.style.filter = blurStr;

      const p = clamp(-topView / maxScroll);
      const count = services.length;
      const activeFloat = p * (count - 1);
      const nearest = Math.max(0, Math.min(count - 1, Math.round(activeFloat)));
      if (nearest !== lastActive) {
        lastActive = nearest;
        setActiveIdx(nearest);
        setFlippedIdx(null);
      }

      const isPhone = stageW <= 680;
      const stepX = isPhone ? Math.min(230, stageW * 0.64) : Math.min(350, stageW * 0.265);

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const slot = i - activeFloat;
        const absSlot = Math.abs(slot);

        if (isPhone) {
          // Mobile concave inner-cylinder barrel (matches reference layout)
          if (absSlot > 2.2) {
            el.style.opacity = "0";
            el.style.pointerEvents = "none";
            el.style.transform = `translate3d(${(Math.sign(slot) * stepX * 2.1).toFixed(1)}px, 0, 80px) scale(0.9)`;
            el.style.filter = "";
            continue;
          }

          const angle = Math.max(-52, Math.min(52, -slot * 40));
          const tx = slot * stepX;
          const tz = Math.min(72, absSlot * 48) - 24;
          const sc = 1 + Math.min(0.06, absSlot * 0.04);
          const op = absSlot < 1.35 ? 1 - absSlot * 0.14 : clamp((2.15 - absSlot) / 0.8) * 0.82;
          const blurPx = absSlot <= 0.12 ? 0 : Math.min(3.5, Math.max(0, absSlot - 0.12) * 3.2);

          el.style.transform =
            absSlot <= 0.005
              ? "translate3d(0, 0, -24px) scale(1)"
              : `translate3d(${tx.toFixed(1)}px, 0, ${tz.toFixed(1)}px) rotateY(${angle.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
          el.style.filter = blurPx > 0.15 ? `blur(${blurPx.toFixed(2)}px)` : "";
          el.style.opacity = op.toFixed(3);
          el.style.zIndex = String(Math.round(40 - absSlot * 10));
          el.style.pointerEvents = op > 0.25 ? "auto" : "none";
          continue;
        }

        el.style.filter = "";
        if (absSlot > 2.85) {
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
          el.style.transform = `translate3d(${(Math.sign(slot) * stepX * 2.5).toFixed(1)}px, 0, -240px) scale(0.55)`;
          continue;
        }

        const tx = slot * stepX;
        const tz = -absSlot * 120;
        const sc = Math.max(0.62, 1 - absSlot * 0.16);
        const op = absSlot < 1.9 ? 1 - absSlot * 0.26 : clamp((2.8 - absSlot) / 0.9) * 0.5;

        el.style.transform =
          absSlot <= 0.005
            ? "translate3d(0, 0, 0) scale(1)"
            : `translate3d(${tx.toFixed(1)}px, 0, ${tz.toFixed(1)}px) scale(${sc.toFixed(3)})`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(Math.round(40 - absSlot * 10));
        el.style.pointerEvents = op > 0.2 ? "auto" : "none";
      }
    }

    function step(now: number) {
      raf = 0;
      if (document.hidden) return;
      const targetY = window.scrollY || 0;
      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
      lastNow = now;
      const diff = targetY - smoothY;
      if (reduced.matches || Math.abs(diff) < 0.08) {
        smoothY = targetY;
      } else {
        const k = 1 - Math.exp(-11.5 * dt);
        smoothY += diff * k;
        raf = requestAnimationFrame(step);
      }
      applyFrame(smoothY);
    }

    const schedule = () => {
      if (!raf && !document.hidden) {
        lastNow = performance.now();
        raf = requestAnimationFrame(step);
      }
    };

    const onResize = () => {
      measure();
      smoothY = window.scrollY || 0;
      applyFrame(smoothY);
    };

    measure();
    applyFrame(smoothY);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    reduced.addEventListener("change", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      reduced.removeEventListener("change", onResize);
      const sky = document.querySelector<HTMLElement>(".site-sky");
      const hero = document.querySelector<HTMLElement>(".page-hero");
      if (sky) sky.style.filter = "";
      if (hero) hero.style.filter = "";
    };
  }, []);

  const activeService = services[activeIdx];
  const activeMeta = SERVICE_META[activeIdx];

  return (
    <>
      {/* Full-viewport atmospheric tinted blur curtain with moving glow + subtle film grain */}
      <div
        ref={curtainRef}
        className="srv-blur-curtain"
        aria-hidden="true"
        style={
          {
            "--active-bg-tint": activeMeta.bgTint,
            "--active-glow": activeMeta.glow,
            "--active-glow-soft": activeMeta.soft,
          } as React.CSSProperties
        }
      >
        <span className="srv-aura srv-aura--a" />
        <span className="srv-aura srv-aura--b" />
        <span className="srv-grain" />
      </div>

      <section ref={trackRef} className="srv-track" aria-label="All eight services">
        <div ref={stickyRef} className="srv-sticky">
          <div
            className="srv-sticky-inner"
            style={
              {
                "--srv-accent": activeMeta.accent,
                "--active-glow": activeMeta.glow,
                "--active-glow-soft": activeMeta.soft,
              } as React.CSSProperties
            }
          >
            <div className="srv-ambient-glow" aria-hidden="true" />
            <div className="srv-ambient-core" aria-hidden="true" />

            {/* Mobile concave header (matches reference top typography) */}
            <div className="srv-mob-header" aria-hidden="true">
              <p className="srv-mob-brand">MarkandTell</p>
              <p className="srv-mob-sub">Strategy &bull; Storytelling &bull; Digital</p>
            </div>

            <div className="srv-cyl-wrap">
              {/* Concave top horizon mask on mobile */}
              <svg className="srv-cyl-cap srv-cyl-cap--top" viewBox="0 0 400 54" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0,0 L400,0 L400,18 Q200,56 0,18 Z" fill="#05060b" />
              </svg>

              <ul className="srv-stage" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                {services.map((service, idx) => {
                  const meta = SERVICE_META[idx];
                  const isCenter = idx === activeIdx;
                  const isFlipped = flippedIdx === idx;
                  return (
                    <li
                      key={service.slug}
                      id={service.slug}
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      className="srv-card-slot"
                      data-service-card={idx}
                      data-center={isCenter ? "true" : "false"}
                      data-flipped={isFlipped ? "true" : "false"}
                      style={
                        {
                          "--srv-accent": meta.accent,
                          "--active-glow-soft": meta.soft,
                          listStyle: "none",
                        } as React.CSSProperties
                      }
                      onClick={() => {
                        if (!isCenter) {
                          setFlippedIdx(null);
                          scrollToService(idx);
                        } else {
                          setFlippedIdx((prev) => (prev === idx ? null : idx));
                        }
                      }}
                    >
                      <div className="srv-flip-inner">
                        {/* Front Face: Coverflow poster */}
                        <div className="srv-face srv-front">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={meta.image}
                            alt=""
                            aria-hidden="true"
                            className="srv-img"
                            loading="eager"
                            decoding="async"
                          />
                          <div className="srv-shade" aria-hidden="true" />

                          <div className="srv-top-bar">
                            <span className="srv-badge-circle">{service.number}</span>
                            <span className="srv-score">
                              {meta.score}
                              <span>★</span>
                            </span>
                          </div>

                          <div className="srv-front-copy">
                            <h3>{service.name}</h3>
                            <p className="srv-front-hook">{service.headline}</p>
                            <div className="srv-chips">
                              {service.capabilities.slice(0, 2).map((cap) => (
                                <span key={cap} className="srv-chip">
                                  {cap}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Mobile curved arc title along bottom edge */}
                          <svg className="srv-mob-curve-title" viewBox="0 0 260 66" aria-hidden="true">
                            <defs>
                              <path id={`srv-arc-${service.slug}`} d="M 6 54 Q 130 16 254 54" />
                            </defs>
                            <text textLength="220" lengthAdjust="spacingAndGlyphs">
                              <textPath href={`#srv-arc-${service.slug}`} startOffset="50%" textAnchor="middle">
                                {service.name}
                              </textPath>
                            </text>
                          </svg>
                        </div>

                        {/* Back Face: Full service summary, capabilities & Enquire Now */}
                        <div className="srv-face srv-back">
                          <div className="srv-back-head">
                            <span className="srv-back-kicker">
                              {service.number} / 08 Service
                            </span>
                            <button
                              type="button"
                              className="srv-back-flip-btn"
                              aria-label={`Flip ${service.name} card back`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setFlippedIdx(null);
                              }}
                            >
                              ↻
                            </button>
                          </div>

                          <div className="srv-back-body">
                            <h4>{service.name}</h4>
                            <p>{service.summary}</p>
                            <ul className="srv-caps" aria-label={`${service.name} capabilities`}>
                              {service.capabilities.map((cap) => (
                                <li key={cap}>{cap}</li>
                              ))}
                            </ul>
                          </div>

                          <Link
                            href={`/contact?service=${service.slug}`}
                            className="srv-cta"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <span>Enquire Now</span>
                            <span aria-hidden="true">→</span>
                          </Link>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Concave bottom horizon mask on mobile */}
              <svg className="srv-cyl-cap srv-cyl-cap--bot" viewBox="0 0 400 54" preserveAspectRatio="none" aria-hidden="true">
                <path d="M0,54 L400,54 L400,36 Q200,-2 0,36 Z" fill="#05060b" />
              </svg>
            </div>

            {/* Mobile concave footer (matches reference bottom typography + quick tap/arrow nav) */}
            <div className="srv-mob-footer">
              <p className="srv-mob-cta-title">Let&apos;s Create</p>
              <p className="srv-mob-cta-sub">{activeService.number} / 08 · Tap center card</p>
            </div>

            <div className="srv-hud">
              <button
                type="button"
                className="srv-arrow"
                aria-label="Previous service"
                onClick={() => {
                  setFlippedIdx(null);
                  scrollToService((activeIdx - 1 + services.length) % services.length);
                }}
              >
                ←
              </button>
              <span className="srv-hud-label">
                {activeService.number} / 08 · {activeService.name} · Tap center card for details
              </span>
              <button
                type="button"
                className="srv-arrow"
                aria-label="Next service"
                onClick={() => {
                  setFlippedIdx(null);
                  scrollToService((activeIdx + 1) % services.length);
                }}
              >
                →
              </button>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
