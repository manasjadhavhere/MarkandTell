"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { services } from "@/content/services";
import { REDUCED_QUERY } from "@/features/constellation/motionState";
import "./services-showcase.css";

const SERVICE_META = [
  { image: "/cards/01-brand-strategy.webp", accent: "#7ea8ff", glow: "rgb(68 134 255 / 0.56)", glow2: "rgb(132 92 252 / 0.42)", soft: "rgb(82 134 245 / 0.28)", bgTint: "rgb(44 82 186 / 0.28)", score: "01" },
  { image: "/cards/02-social-media.webp", accent: "#ff5c8a", glow: "rgb(246 46 108 / 0.58)", glow2: "rgb(168 48 218 / 0.42)", soft: "rgb(235 45 96 / 0.30)", bgTint: "rgb(164 24 72 / 0.30)", score: "02" },
  { image: "/cards/03-creative-production.webp", accent: "#6aa8ff", glow: "rgb(56 140 255 / 0.56)", glow2: "rgb(246 176 54 / 0.34)", soft: "rgb(66 126 238 / 0.28)", bgTint: "rgb(32 76 176 / 0.28)", score: "03" },
  { image: "/cards/04-performance-marketing.webp", accent: "#ffd15c", glow: "rgb(246 178 42 / 0.54)", glow2: "rgb(236 86 52 / 0.40)", soft: "rgb(240 176 48 / 0.28)", bgTint: "rgb(156 96 18 / 0.28)", score: "04" },
  { image: "/cards/05-website-digital.webp", accent: "#67e8f9", glow: "rgb(38 208 242 / 0.54)", glow2: "rgb(118 82 248 / 0.42)", soft: "rgb(42 186 218 / 0.28)", bgTint: "rgb(18 112 148 / 0.28)", score: "05" },
  { image: "/cards/06-seo.webp", accent: "#6ee7b7", glow: "rgb(36 212 152 / 0.54)", glow2: "rgb(22 148 202 / 0.42)", soft: "rgb(48 188 134 / 0.28)", bgTint: "rgb(16 118 86 / 0.28)", score: "06" },
  { image: "/cards/07-email-automation.webp", accent: "#f0abfc", glow: "rgb(216 96 248 / 0.54)", glow2: "rgb(88 104 246 / 0.42)", soft: "rgb(198 106 232 / 0.28)", bgTint: "rgb(124 42 164 / 0.28)", score: "07" },
  { image: "/cards/08-integrated-campaigns.webp", accent: "#fcd34d", glow: "rgb(246 186 52 / 0.54)", glow2: "rgb(234 88 118 / 0.40)", soft: "rgb(228 172 38 / 0.28)", bgTint: "rgb(148 98 20 / 0.28)", score: "08" },
];

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

// Center-dwell staircase curve so each card settles and locks cleanly in the dead center while scrolling
const snapWithDwell = (raw: number, maxIdx: number) => {
  if (raw <= 0) return 0;
  if (raw >= maxIdx) return maxIdx;
  const k = Math.floor(raw);
  const u = raw - k;
  if (u <= 0.26) return k;
  if (u >= 0.74) return k + 1;
  return k + smooth((u - 0.26) / 0.48);
};

export function ServicesShowcase() {
  const trackRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const curtainRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const hudLabelRef = useRef<HTMLSpanElement>(null);
  const mobSubRef = useRef<HTMLParagraphElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const wheelItemRefs = useRef<(SVGGElement | null)[]>([]);
  const activeIdxRef = useRef(0);

  const syncWheelFlipVisibility = () => {
    for (let i = 0; i < services.length; i++) {
      const wEl = wheelItemRefs.current[i];
      const cardEl = cardRefs.current[i];
      if (!wEl || !cardEl) continue;
      wEl.dataset.hiddenByFlip = cardEl.getAttribute("data-flipped") === "true" ? "true" : "false";
    }
  };

  const clearFlips = () => {
    for (const card of cardRefs.current) {
      if (card?.getAttribute("data-flipped") === "true") {
        card.setAttribute("data-flipped", "false");
      }
    }
    syncWheelFlipVisibility();
  };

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
    let lastBlurOp = "";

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

      // Depth-of-field background blur on desktop only; on non-desktop (<= 960px) keep SiteSky continuous so section blends seamlessly!
      const isNonDesktop = stageW <= 960;
      const enterP = smooth((vh * 0.78 - topView) / (vh * 0.42));
      const exitP = smooth((vh * 0.92 - bottomView) / (vh * 0.35));
      const blurOpacity = reduced.matches || isNonDesktop ? 0 : clamp(enterP * (1 - exitP));
      const nextOp = blurOpacity.toFixed(3);
      if (curtainRef.current && nextOp !== lastBlurOp) {
        lastBlurOp = nextOp;
        curtainRef.current.style.opacity = nextOp;
      }
      const dofActive = !isNonDesktop && blurOpacity > 0.36;
      const root = document.documentElement;
      if (root.classList.contains("srv-dof-active") !== dofActive) {
        root.classList.toggle("srv-dof-active", dofActive);
        root.dataset.skyPaused = dofActive ? "true" : "false";
      }

      if (topView > vh * 1.4 || bottomView < -vh * 0.4) {
        return;
      }

      const p = clamp(-topView / maxScroll);
      const count = services.length;
      const activeFloat = reduced.matches ? Math.round(p * (count - 1)) : snapWithDwell(p * (count - 1), count - 1);
      const nearest = Math.max(0, Math.min(count - 1, Math.round(activeFloat)));
      if (nearest !== lastActive) {
        lastActive = nearest;
        activeIdxRef.current = nearest;
        const meta = SERVICE_META[nearest];
        const svc = services[nearest];

        for (let c = 0; c < count; c++) {
          const cardEl = cardRefs.current[c];
          if (!cardEl) continue;
          cardEl.setAttribute("data-center", c === nearest ? "true" : "false");
          if (cardEl.getAttribute("data-flipped") === "true") {
            cardEl.setAttribute("data-flipped", "false");
          }
          const wEl = wheelItemRefs.current[c];
          if (wEl) wEl.dataset.hiddenByFlip = "false";
        }
        if (curtainRef.current) {
          curtainRef.current.style.setProperty("--active-bg-tint", meta.bgTint);
        }
        if (innerRef.current) {
          innerRef.current.style.setProperty("--srv-accent", meta.accent);
          innerRef.current.style.setProperty("--active-glow", meta.glow);
          innerRef.current.style.setProperty("--active-glow-2", meta.glow2);
          innerRef.current.style.setProperty("--active-glow-soft", meta.soft);
        }
        if (hudLabelRef.current) {
          hudLabelRef.current.textContent = `${svc.number} / 08 · ${svc.name} · Tap center card for details`;
        }
        if (mobSubRef.current) {
          mobSubRef.current.textContent = `${svc.number} / 08 · Tap center card`;
        }
      }

      const isPhone = stageW <= 680;
      const stepX = isPhone ? Math.min(226, stageW * 0.58) : Math.min(350, stageW * 0.265);

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        if (!el) continue;
        const slot = i - activeFloat;
        const absSlot = Math.abs(slot);

        if (isPhone) {
          // Rotating circular bottom text wheel (rolls each title in a circle from bottom-right -> top of center card -> bottom-left)
          const wEl = wheelItemRefs.current[i];
          if (wEl) {
            if (absSlot > 1.65 || wEl.dataset.hiddenByFlip === "true") {
              wEl.style.opacity = "0";
            } else {
              const wheelDeg = slot * 76;
              const wOp = absSlot < 1.08 ? 1 - absSlot * 0.1 : clamp((1.65 - absSlot) / 0.57) * 0.88;
              wEl.style.opacity = wOp.toFixed(3);
              wEl.style.transform = `rotate(${wheelDeg.toFixed(2)}deg)`;
            }
          }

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
          const op = absSlot < 1.35 ? 1 - absSlot * 0.28 : clamp((2.15 - absSlot) / 0.8) * 0.62;

          el.style.transform =
            absSlot <= 0.005
              ? "translate3d(0, 0, -24px) scale(1)"
              : `translate3d(${tx.toFixed(1)}px, 0, ${tz.toFixed(1)}px) rotateY(${angle.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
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
      document.documentElement.classList.remove("srv-dof-active");
      delete document.documentElement.dataset.skyPaused;
    };
  }, []);

  const initialService = services[0];
  const initialMeta = SERVICE_META[0];

  return (
    <>
      {/* Frosted obsidian depth-of-field veil + subtle top ambient wash + fine grain */}
      <div
        ref={curtainRef}
        className="srv-blur-curtain"
        aria-hidden="true"
        style={
          {
            "--active-bg-tint": initialMeta.bgTint,
          } as React.CSSProperties
        }
      >
        <span className="srv-horizon-wash" />
        <span className="srv-grain" />
      </div>

      <section ref={trackRef} className="srv-track" aria-label="All eight services">
        <div ref={stickyRef} className="srv-sticky">
          <div
            ref={innerRef}
            className="srv-sticky-inner"
            style={
              {
                "--srv-accent": initialMeta.accent,
                "--active-glow": initialMeta.glow,
                "--active-glow-2": initialMeta.glow2,
                "--active-glow-soft": initialMeta.soft,
              } as React.CSSProperties
            }
          >
            <div className="srv-ambient-glow" aria-hidden="true" />

            {/* Mobile concave header (matches reference top typography) */}
            <div className="srv-mob-header" aria-hidden="true">
              <p className="srv-mob-brand">MarkandTell</p>
              <p className="srv-mob-sub">Strategy &bull; Storytelling &bull; Digital</p>
            </div>

            <div className="srv-cyl-outer">
              <div className="srv-cyl-wrap">
                <ul className="srv-stage" style={{ listStyle: "none", margin: 0, padding: 0 }}>
                  {services.map((service, idx) => {
                    const meta = SERVICE_META[idx];
                    return (
                      <li
                        key={service.slug}
                        id={service.slug}
                        ref={(el) => {
                          cardRefs.current[idx] = el;
                        }}
                        className="srv-card-slot"
                        data-service-card={idx}
                        data-center={idx === 0 ? "true" : "false"}
                        data-flipped="false"
                        style={
                          {
                            "--srv-accent": meta.accent,
                            "--active-glow-soft": meta.soft,
                            listStyle: "none",
                          } as React.CSSProperties
                        }
                        onClick={() => {
                          if (idx !== activeIdxRef.current) {
                            clearFlips();
                            scrollToService(idx);
                          } else {
                            const el = cardRefs.current[idx];
                            if (!el) return;
                            const next = el.getAttribute("data-flipped") !== "true";
                            clearFlips();
                            el.setAttribute("data-flipped", next ? "true" : "false");
                            syncWheelFlipVisibility();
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
                              loading={idx < 3 ? "eager" : "lazy"}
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
                                  cardRefs.current[idx]?.setAttribute("data-flipped", "false");
                                  syncWheelFlipVisibility();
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
              </div>

              {/* Mobile rotating 360-deg circular bottom text wheel (rolls titles in a circle around Let's Create) */}
              <svg className="srv-mob-wheel" viewBox="0 0 360 360" aria-hidden="true">
                <defs>
                  <path id="srv-wheel-circle-arc" d="M 28.6,166.7 A 152,152 0 0,1 331.4,166.7" />
                </defs>
                {services.map((service, idx) => (
                  <g
                    key={service.slug}
                    ref={(el) => {
                      wheelItemRefs.current[idx] = el;
                    }}
                    className="srv-mob-wheel-item"
                  >
                    <text
                      textLength={service.name.length > 17 ? 148 : undefined}
                      lengthAdjust="spacingAndGlyphs"
                    >
                      <textPath href="#srv-wheel-circle-arc" startOffset="50%" textAnchor="middle">
                        {service.name}
                      </textPath>
                    </text>
                  </g>
                ))}
              </svg>
            </div>

            {/* Mobile concave footer (matches reference bottom typography + quick tap/arrow nav) */}
            <div className="srv-mob-footer">
              <p className="srv-mob-cta-title">Let&apos;s Create</p>
              <p ref={mobSubRef} className="srv-mob-cta-sub">{initialService.number} / 08 · Tap center card</p>
            </div>

            <div className="srv-hud">
              <button
                type="button"
                className="srv-arrow"
                aria-label="Previous service"
                onClick={() => {
                  clearFlips();
                  scrollToService((activeIdxRef.current - 1 + services.length) % services.length);
                }}
              >
                ←
              </button>
              <span ref={hudLabelRef} className="srv-hud-label">
                {initialService.number} / 08 · {initialService.name} · Tap center card for details
              </span>
              <button
                type="button"
                className="srv-arrow"
                aria-label="Next service"
                onClick={() => {
                  clearFlips();
                  scrollToService((activeIdxRef.current + 1) % services.length);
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
