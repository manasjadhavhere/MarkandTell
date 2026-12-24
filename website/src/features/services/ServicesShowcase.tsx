"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { services } from "@/content/services";
import { REDUCED_QUERY } from "@/features/constellation/motionState";
import "./services-showcase.css";

const SERVICE_META = [
  { image: "/cards/01-brand-strategy.webp", mobImage: "/cards/mob/01-brand-strategy.webp", accent: "#7ea8ff", glow: "rgb(68 134 255 / 0.28)", glow2: "rgb(132 92 252 / 0.2)", soft: "rgb(82 134 245 / 0.16)", bgTint: "rgb(44 82 186 / 0.16)", score: "01" },
  { image: "/cards/02-social-media.webp", mobImage: "/cards/mob/02-social-media.webp", accent: "#ff5c8a", glow: "rgb(246 46 108 / 0.28)", glow2: "rgb(168 48 218 / 0.2)", soft: "rgb(235 45 96 / 0.16)", bgTint: "rgb(164 24 72 / 0.17)", score: "02" },
  { image: "/cards/03-creative-production.webp", mobImage: "/cards/mob/03-creative-production.webp", accent: "#6aa8ff", glow: "rgb(56 140 255 / 0.28)", glow2: "rgb(246 176 54 / 0.18)", soft: "rgb(66 126 238 / 0.16)", bgTint: "rgb(32 76 176 / 0.16)", score: "03" },
  { image: "/cards/04-performance-marketing.webp", mobImage: "/cards/mob/04-performance-marketing.webp", accent: "#ffd15c", glow: "rgb(246 178 42 / 0.26)", glow2: "rgb(236 86 52 / 0.19)", soft: "rgb(240 176 48 / 0.15)", bgTint: "rgb(156 96 18 / 0.16)", score: "04" },
  { image: "/cards/05-website-digital.webp", mobImage: "/cards/mob/05-website-digital.webp", accent: "#67e8f9", glow: "rgb(38 208 242 / 0.26)", glow2: "rgb(118 82 248 / 0.2)", soft: "rgb(42 186 218 / 0.15)", bgTint: "rgb(18 112 148 / 0.16)", score: "05" },
  { image: "/cards/06-seo.webp", mobImage: "/cards/mob/06-seo.webp", accent: "#6ee7b7", glow: "rgb(36 212 152 / 0.26)", glow2: "rgb(22 148 202 / 0.2)", soft: "rgb(48 188 134 / 0.15)", bgTint: "rgb(16 118 86 / 0.16)", score: "06" },
  { image: "/cards/07-email-automation.webp", mobImage: "/cards/mob/07-email-automation.webp", accent: "#f0abfc", glow: "rgb(216 96 248 / 0.26)", glow2: "rgb(88 104 246 / 0.2)", soft: "rgb(198 106 232 / 0.15)", bgTint: "rgb(124 42 164 / 0.16)", score: "07" },
  { image: "/cards/08-integrated-campaigns.webp", mobImage: "/cards/mob/08-integrated-campaigns.webp", accent: "#fcd34d", glow: "rgb(246 186 52 / 0.26)", glow2: "rgb(234 88 118 / 0.19)", soft: "rgb(228 172 38 / 0.15)", bgTint: "rgb(148 98 20 / 0.16)", score: "08" },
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
  const innerRef = useRef<HTMLDivElement>(null);
  const ambientGlowRef = useRef<HTMLDivElement>(null);
  const hudLabelRef = useRef<HTMLSpanElement>(null);
  const mobSubRef = useRef<HTMLParagraphElement>(null);
  const cardRefs = useRef<(HTMLLIElement | null)[]>([]);
  const bgPlateRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const wheelItemRefs = useRef<(SVGSVGElement | null)[]>([]);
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
    const stickyTop = parseFloat(getComputedStyle(sticky).top) || 0;
    const trackTop = track.getBoundingClientRect().top + (window.scrollY || 0);
    const targetP = index / Math.max(1, services.length - 1);
    window.scrollTo({ top: Math.max(0, trackTop - stickyTop + maxS * targetP), behavior: "smooth" });
  };

  useEffect(() => {
    const reduced = matchMedia(REDUCED_QUERY);
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)");
    let raf = 0;
    let lastNow = 0;
    let lastInputAt = 0;
    let smoothY = window.scrollY || 0;
    let trackTop = 0;
    let trackH = 1;
    let stickyH = 1;
    let stickyTop = 0;
    let maxScroll = 1;
    let stageW = 1200;
    let cardW = 340;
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
      stickyTop = parseFloat(getComputedStyle(sticky).top) || 0;
      maxScroll = Math.max(1, trackH - stickyH);
      stageW = sticky.clientWidth || window.innerWidth;
      cardW = cardRefs.current.find((c) => c && c.offsetWidth > 0)?.offsetWidth || 340;
    }

    function applyFrame(sy: number) {
      const vh = window.innerHeight || 900;
      const topView = trackTop - sy;
      const bottomView = topView + trackH;

      // Smooth obsidian vignette curtain on desktop (zero full-screen CSS filter:blur lag!)
      const isNonDesktop = stageW <= 960;
      const enterP = smooth((vh * 0.78 - topView) / (vh * 0.42));
      const exitP = smooth((vh * 0.92 - bottomView) / (vh * 0.35));
      const blurOpacity = reduced.matches || isNonDesktop ? 0 : clamp(enterP * (1 - exitP));
      const nextOp = blurOpacity.toFixed(3);
      if (curtainRef.current && nextOp !== lastBlurOp) {
        lastBlurOp = nextOp;
        curtainRef.current.style.opacity = nextOp;
      }
      const nextPaused = !isNonDesktop && blurOpacity > 0.85 ? "true" : "false";
      if (document.documentElement.dataset.skyPaused !== nextPaused) {
        document.documentElement.dataset.skyPaused = nextPaused;
      }

      if (topView > vh * 1.4 || bottomView < -vh * 0.4) {
        return;
      }

      const p = clamp((stickyTop - topView) / maxScroll);
      const count = services.length;
      const activeFloat = p * (count - 1);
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
          if (cardEl.getAttribute("data-flipped") === "true" || cardEl.hasAttribute("data-flip-ready")) {
            cardEl.setAttribute("data-flipped", "false");
            cardEl.removeAttribute("data-flip-ready");
          }
          const wEl = wheelItemRefs.current[c];
          if (wEl) wEl.dataset.hiddenByFlip = "false";
        }
        if (ambientGlowRef.current) {
          ambientGlowRef.current.style.setProperty("--active-glow", meta.glow);
          ambientGlowRef.current.style.setProperty("--active-glow-soft", meta.soft);
        }
        if (hudLabelRef.current) {
          hudLabelRef.current.textContent = `${svc.number} / 08 · ${svc.name} · Tap center card for details`;
        }
        if (mobSubRef.current) {
          mobSubRef.current.textContent = `${svc.number} / 08 · Tap center card`;
        }
      }

      const isPhone = stageW <= 680;
      const mobStepX = cardW + 16;
      const deskGap = Math.max(18, Math.min(28, stageW * 0.018));
      const innerStep = cardW * 0.92 + deskGap;
      const outerStep = cardW * 0.76 + deskGap;

      for (let i = 0; i < count; i++) {
        const el = cardRefs.current[i];
        const slot = i - activeFloat;
        const absSlot = Math.abs(slot);

        // GPU-composited full-screen color crossfade (hide inactive plates so at most 1-2 plates ever composite!)
        const plate = bgPlateRefs.current[i];
        if (plate && !isNonDesktop) {
          const plateOp = absSlot >= 1.05 ? 0 : smooth(1 - absSlot / 1.05);
          const nextPlateOp = plateOp <= 0.004 ? "0" : plateOp.toFixed(3);
          if (plate.style.opacity !== nextPlateOp) {
            plate.style.opacity = nextPlateOp;
            plate.style.visibility = nextPlateOp === "0" ? "hidden" : "visible";
          }
        }

        if (!el) continue;

        if (isPhone) {
          // Rotating GPU-cached curved title wheel layers around Let's Create (wide 98deg separation = zero collision!)
          const wEl = wheelItemRefs.current[i];
          if (wEl) {
            if (absSlot > 1.22 || wEl.dataset.hiddenByFlip === "true") {
              if (wEl.style.visibility !== "hidden") {
                wEl.style.opacity = "0";
                wEl.style.visibility = "hidden";
                wEl.style.willChange = "auto";
              }
            } else {
              const wheelDeg = slot * 98;
              const wOp = absSlot < 0.88 ? 1 - absSlot * 0.14 : clamp((1.22 - absSlot) / 0.34) * 0.85;
              if (wEl.style.visibility !== "visible") {
                wEl.style.visibility = "visible";
                wEl.style.willChange = "transform, opacity";
              }
              wEl.style.opacity = wOp.toFixed(3);
              wEl.style.transform = `translateZ(0) rotate(${wheelDeg.toFixed(2)}deg)`;
            }
          }

          // Pure 2D non-overlapping horizontal strip inside concave lens (matches Ajju.studio reference with crisp 16px gaps & 0 3D WebKit stalls!)
          if (absSlot > 1.75) {
            if (el.style.visibility !== "hidden") {
              el.style.opacity = "0";
              el.style.visibility = "hidden";
              el.style.pointerEvents = "none";
              el.style.willChange = "auto";
            }
            continue;
          }

          if (el.style.visibility !== "visible") {
            el.style.visibility = "visible";
            el.style.willChange = "transform, opacity";
          }
          const tx = slot * mobStepX;
          const op = absSlot < 1.15 ? 1 - absSlot * 0.18 : clamp((1.75 - absSlot) / 0.6) * 0.78;

          el.style.transform =
            absSlot <= 0.004
              ? "translate3d(0, 0, 0)"
              : `translate3d(${tx.toFixed(1)}px, 0, 0)`;
          el.style.opacity = op.toFixed(3);
          const nextZ = String(Math.round(40 - absSlot * 10));
          if (el.style.zIndex !== nextZ) el.style.zIndex = nextZ;
          const nextPtr = op > 0.22 ? "auto" : "none";
          if (el.style.pointerEvents !== nextPtr) el.style.pointerEvents = nextPtr;
          continue;
        }

        // Desktop non-overlapping 5-card horizontal showcase (constant gap at all scroll fractions, zero overlap glitches!)
        if (absSlot > 2.75) {
          if (el.style.visibility !== "hidden") {
            el.style.opacity = "0";
            el.style.visibility = "hidden";
            el.style.pointerEvents = "none";
            el.style.willChange = "auto";
          }
          continue;
        }

        if (el.style.visibility !== "visible") {
          el.style.visibility = "visible";
          el.style.willChange = "transform, opacity";
        }

        const dist = absSlot <= 1 ? absSlot * innerStep : innerStep + (absSlot - 1) * outerStep;
        const tx = Math.sign(slot) * dist;
        const sc = absSlot <= 2 ? 1 - absSlot * 0.16 : Math.max(0.6, 0.68 - (absSlot - 2) * 0.1);
        const op = absSlot <= 1 ? 1 - absSlot * 0.22 : absSlot <= 2 ? 0.78 - (absSlot - 1) * 0.36 : clamp((2.75 - absSlot) / 0.75) * 0.42;

        el.style.transform =
          absSlot <= 0.003
            ? "translate3d(0, 0, 0) scale(1)"
            : `translate3d(${tx.toFixed(1)}px, 0, 0) scale(${sc.toFixed(4)})`;
        el.style.opacity = op.toFixed(3);
        const nextZ = String(Math.round(40 - absSlot * 10));
        if (el.style.zIndex !== nextZ) el.style.zIndex = nextZ;
        const nextPtr = op > 0.18 ? "auto" : "none";
        if (el.style.pointerEvents !== nextPtr) el.style.pointerEvents = nextPtr;
      }
    }

    function step(now: number) {
      raf = 0;
      if (document.hidden) return;
      const targetY = window.scrollY || 0;
      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
      lastNow = now;
      const diff = targetY - smoothY;
      // Smooth 60fps sub-pixel interpolation across iOS Safari's quantized scroll bursts
      const rate = !finePointer.matches || stageW <= 960 ? 24 : 17;
      const stillGesturing = now - lastInputAt < 160;
      if (reduced.matches || (Math.abs(diff) < 0.08 && !stillGesturing)) {
        smoothY = targetY;
      } else {
        const k = 1 - Math.exp(-rate * dt);
        smoothY += diff * k;
        raf = requestAnimationFrame(step);
      }
      applyFrame(smoothY);
    }

    const schedule = () => {
      lastInputAt = performance.now();
      if (!raf && !document.hidden) {
        lastNow = lastInputAt;
        raf = requestAnimationFrame(step);
      }
    };

    let lastResizeW = window.innerWidth || 1;
    let lastResizeH = window.innerHeight || 1;
    const onResize = () => {
      const nw = window.innerWidth || 1;
      const nh = window.innerHeight || 1;
      // Ignore mobile browser URL-bar height-only resize storms during scroll
      if ((!finePointer.matches || nw <= 960) && Math.abs(nw - lastResizeW) < 2 && Math.abs(nh - lastResizeH) < 160) {
        return;
      }
      lastResizeW = nw;
      lastResizeH = nh;
      measure();
      smoothY = window.scrollY || 0;
      applyFrame(smoothY);
    };

    measure();
    applyFrame(smoothY);

    // Warm remaining lazy card images after initial paint using native srcSet selection
    const idleTimer = window.setTimeout(() => {
      for (let i = 2; i < cardRefs.current.length; i++) {
        const img = cardRefs.current[i]?.querySelector<HTMLImageElement>("img[loading='lazy']");
        if (img) img.loading = "eager";
      }
    }, 650);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("touchmove", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    reduced.addEventListener("change", onResize);

    return () => {
      window.clearTimeout(idleTimer);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("touchmove", schedule);
      window.removeEventListener("resize", onResize);
      reduced.removeEventListener("change", onResize);
      delete document.documentElement.dataset.skyPaused;
    };
  }, []);

  const initialService = services[0];
  const initialMeta = SERVICE_META[0];

  return (
    <>
      {/* Pre-composited full-viewport dimmed dual-tone gradient plates (rasterized once, crossfaded on GPU = zero scroll hitches!) */}
      <div
        ref={curtainRef}
        className="srv-blur-curtain"
        aria-hidden="true"
      >
        {SERVICE_META.map((meta, idx) => (
          <span
            key={meta.score}
            ref={(el) => {
              bgPlateRefs.current[idx] = el;
            }}
            className="srv-bg-plate"
            style={
              {
                opacity: idx === 0 ? 1 : 0,
                visibility: idx === 0 ? "visible" : "hidden",
                "--plate-glow": meta.glow,
                "--plate-glow-2": meta.glow2,
                "--plate-tint": meta.bgTint,
              } as React.CSSProperties
            }
          />
        ))}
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
            <div ref={ambientGlowRef} className="srv-ambient-glow" aria-hidden="true" />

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
                            el.setAttribute("data-flip-ready", "true");
                            void el.offsetWidth;
                            el.setAttribute("data-flipped", next ? "true" : "false");
                            syncWheelFlipVisibility();
                          }
                        }}
                      >
                        <div className="srv-flip-inner">
                          {/* Front Face: Coverflow poster */}
                          <div className="srv-face srv-front">
                            <picture>
                              <source media="(max-width: 680px)" srcSet={meta.mobImage} type="image/webp" />
                              <img
                                src={meta.image}
                                alt=""
                                aria-hidden="true"
                                className="srv-img"
                                loading={idx < 2 ? "eager" : "lazy"}
                                fetchPriority={idx === 0 ? "high" : undefined}
                                decoding="async"
                              />
                            </picture>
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

              {/* Mobile rotating 360-deg circular bottom text wheel (GPU-cached individual SVG layers) */}
              <div className="srv-mob-wheel" aria-hidden="true">
                {services.map((service, idx) => (
                  <svg
                    key={service.slug}
                    ref={(el) => {
                      wheelItemRefs.current[idx] = el;
                    }}
                    className="srv-mob-wheel-item"
                    viewBox="0 0 360 360"
                  >
                    <defs>
                      <path id={`srv-wheel-arc-${idx}`} d="M 32,180 A 148,148 0 0,1 328,180" />
                    </defs>
                    <text fontSize={service.name.length > 24 ? 10.2 : undefined}>
                      <textPath href={`#srv-wheel-arc-${idx}`} startOffset="50%" textAnchor="middle">
                        {service.name}
                      </textPath>
                    </text>
                  </svg>
                ))}
              </div>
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
