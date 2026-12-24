"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { industries } from "@/content/industries";
import { REDUCED_QUERY } from "@/features/constellation/motionState";
import "./industries-arch.css";

const ACCENTS = [
  { border: "#38e8c6", glow: "rgb(56 232 198 / 0.45)" },
  { border: "#ff8a65", glow: "rgb(255 138 101 / 0.45)" },
  { border: "#ff5eb3", glow: "rgb(255 94 205 / 0.45)" },
  { border: "#ffb74d", glow: "rgb(255 183 77 / 0.45)" },
  { border: "#828ef5", glow: "rgb(130 142 245 / 0.45)" },
  { border: "#2ee59d", glow: "rgb(46 229 157 / 0.45)" },
  { border: "#00f5d4", glow: "rgb(0 245 212 / 0.45)" },
  { border: "#c8ec85", glow: "rgb(200 236 133 / 0.45)" },
  { border: "#a78bfa", glow: "rgb(167 139 250 / 0.45)" },
  { border: "#eb9191", glow: "rgb(235 145 145 / 0.45)" },
];

const INDUSTRY_IMAGES = [
  "/industries/final/01_healthcare.webp",
  "/industries/final/02_construction.webp",
  "/industries/final/03_retail.webp",
  "/industries/final/04_hospitality_travel.webp",
  "/industries/final/05_education.webp",
  "/industries/final/06_finance_growth.webp",
  "/industries/final/07_technology_cloud.webp",
  "/industries/final/08_startup_innovation.webp",
  "/industries/final/09_team_operations.webp",
  "/industries/final/10_corporate_buildings.webp",
] as const;

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smoother = (x: number) => {
  const t = clamp(x);
  return t * t * t * (t * (t * 6 - 15) + 10);
};

export function IndustriesArch() {
  const trackRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const slotRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  useEffect(() => {
    const reduced = matchMedia(REDUCED_QUERY);
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

    let raf = 0;
    let lastNow = 0;
    let smoothY = window.scrollY || 0;
    let trackTop = 0;
    let maxScroll = 1;
    const stageWRef = { current: 1280 };
    let rx = 540;
    let ry = 460;
    let archCenterY = 210;

    function measure() {
      const track = trackRef.current;
      const sticky = stickyRef.current;
      const stage = stageRef.current;
      if (!track || !sticky || !stage) return;

      const centerEl = stage.querySelector<HTMLElement>(".ind-center");
      const scrollNow = window.scrollY || 0;
      trackTop = track.getBoundingClientRect().top + scrollNow;
      maxScroll = Math.max(1, track.offsetHeight - sticky.offsetHeight);

      const vw = sticky.clientWidth || window.innerWidth;
      const vh = sticky.clientHeight || window.innerHeight;
      const stageW = stage.clientWidth || Math.min(1440, vw);
      const stageCS = getComputedStyle(sticky);
      const stageH =
        vh -
        (parseFloat(stageCS.paddingTop) || 0) -
        (parseFloat(stageCS.paddingBottom) || 0);

      const centerW = centerEl?.offsetWidth || Math.min(500, stageW * 0.78);
      const centerH = centerEl?.offsetHeight || 220;

      const isPhone = vw <= 540;
      const isTablet = vw > 540 && vw <= 960;
      const cardRatio = 1.35;
      const spanHalf = isPhone ? 80 : 78;
      const stepRad = ((spanHalf * 2 * Math.PI) / 180) / (industries.length - 1);

      let cardW = isPhone
        ? Math.max(46, Math.min(58, vw * 0.132))
        : isTablet
          ? Math.max(76, Math.min(102, stageW * 0.115))
          : Math.max(102, Math.min(144, stageW * 0.096));

      rx = isPhone
        ? Math.max(122, (stageW - cardW * 1.15) * 0.45)
        : isTablet
          ? Math.min(370, (stageW - cardW * 1.05) * 0.44)
          : Math.min(600, (stageW - cardW * 1.1) * 0.45);

      // Cap cardW against top-arc chord spacing so center arch cards don't crush each other
      if (!isPhone) {
        cardW = Math.min(cardW, rx * stepRad * 0.9);
      }

      // Compute arch radii & vertical placement iteratively so zero cards overlap .ind-center
      let cardH = cardW * cardRatio;
      ry = isPhone ? Math.min(rx * 0.92, stageH * 0.25) : Math.min(rx * 0.82, stageH * 0.56);
      archCenterY = 0;
      let centerOffsetY = 0;

      for (let pass = 0; pass < 6; pass++) {
        cardH = cardW * cardRatio;
        const boundR = Math.hypot(cardW * 0.5, cardH * 0.5) * 0.96;
        const gapToText = isPhone ? 18 : 20;

        // Place uppermost card cleanly below the fixed header with no wasted headroom
        const maxTopEdge = -stageH * 0.5 + 8;
        const outerRad = (spanHalf * Math.PI) / 180;
        const minArchCenterY = maxTopEdge + ry + cardH * 0.5;
        const maxArchCenterY = stageH * 0.5 - 8 + Math.cos(outerRad) * ry - cardH * 0.52;
        archCenterY = isPhone
          ? Math.min(maxArchCenterY, minArchCenterY + 4)
          : Math.min(maxArchCenterY, minArchCenterY + Math.max(0, (maxArchCenterY - minArchCenterY) * 0.08));

        // Find lowest card edge among cards horizontally overlapping .ind-center
        let maxBlockedBottom = -stageH * 0.5;
        const halfBlockX = isPhone ? stageW : centerW * 0.5 + 16;
        for (let i = 0; i < industries.length; i++) {
          const deg = -spanHalf + (i / (industries.length - 1)) * (spanHalf * 2);
          const rad = (deg * Math.PI) / 180;
          const cx = Math.sin(rad) * rx;
          if (Math.abs(cx) - boundR * 0.9 < halfBlockX) {
            const cy = -Math.cos(rad) * ry + archCenterY;
            const bottom = cy + boundR * 0.9;
            if (bottom > maxBlockedBottom) maxBlockedBottom = bottom;
          }
        }

        const minCenterTop = maxBlockedBottom + gapToText;
        const maxCenterTop = stageH * 0.5 - 10 - centerH;

        if (minCenterTop <= maxCenterTop) {
          // Position .ind-center cleanly inside the remaining open hollow
          const idealTop = isPhone
            ? minCenterTop + Math.min(18, (maxCenterTop - minCenterTop) * 0.35)
            : minCenterTop + (maxCenterTop - minCenterTop) * 0.34;
          centerOffsetY = idealTop + centerH * 0.5;
          break;
        }

        // Compact height: tighten ry & cardW while keeping rx wide so center copy fits cleanly
        cardW = Math.max(isPhone ? 42 : 76, cardW * 0.9);
        ry = Math.max(isPhone ? 96 : 165, ry * 0.88);
        centerOffsetY = maxCenterTop + centerH * 0.5;
      }

      stageWRef.current = stageW;
      stage.style.setProperty("--ind-card-w", `${cardW.toFixed(1)}px`);
      stage.style.setProperty("--ind-center-y", `${Math.round(centerOffsetY)}px`);
    }

    function applyFrame(sy: number) {
      const slots = slotRefs.current;
      // Same smooth right-to-left 3D semicircle formation across ALL screen sizes
      const p = reduced.matches ? 1 : clamp((sy - trackTop) / maxScroll);
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${(0.12 + 0.88 * p).toFixed(4)})`;
      }

      const count = industries.length;
      const isPhone = stageWRef.current <= 540;
      const spanHalf = isPhone ? 80 : 78; // graceful upper semicircle arch

      for (let i = 0; i < count; i++) {
        const el = slots[i];
        if (!el) continue;

        const targetDeg = -spanHalf + (i / (count - 1)) * (spanHalf * 2);
        // Flowing wave stagger across the 10 cards
        const cardDelay = i * 0.048;
        const cardDur = 0.56;
        const localP = reduced.matches ? 1 : smoother((p + 0.14 - cardDelay) / cardDur);

        const startDeg = spanHalf + 26 + i * 9;
        const deg = startDeg + (targetDeg - startDeg) * localP;
        const rad = (deg * Math.PI) / 180;

        const x = Math.sin(rad) * rx;
        const y = -Math.cos(rad) * ry + archCenterY;
        const z = (1 - Math.abs(deg) / 90) * (isPhone ? 28 : 56) - (1 - localP) * (isPhone ? 120 : 280);
        // Align cards radially along the semicircle curve for a true rainbow fan
        const rotZ = deg * 0.82;
        const rotY = -deg * (isPhone ? 0.12 : 0.18) - (1 - localP) * (isPhone ? 20 : 34);
        const rotX = (1 - localP) * (isPhone ? 10 : 16);
        const scale = (isPhone ? 0.86 : 0.84) + (isPhone ? 0.14 : 0.16) * localP;
        const op = clamp(localP * 1.5);

        el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(Math.round(20 + Math.cos(rad) * 12));
        el.style.pointerEvents = op > 0.25 ? "auto" : "none";
      }
    }

    function step(now: number) {
      raf = 0;
      if (document.hidden) return;
      const targetY = window.scrollY || 0;
      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
      lastNow = now;

      const diff = targetY - smoothY;
      if (reduced.matches || !finePointer.matches || stageWRef.current <= 960 || Math.abs(diff) < 0.08) {
        smoothY = targetY;
      } else {
        // Silky frame-rate-independent inertia damping on desktop
        const k = 1 - Math.exp(-9.5 * dt);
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

    let lastResizeW = window.innerWidth || 1;
    let lastResizeH = window.innerHeight || 1;
    const onResize = () => {
      const nw = window.innerWidth || 1;
      const nh = window.innerHeight || 1;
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

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    reduced.addEventListener("change", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      reduced.removeEventListener("change", onResize);
    };
  }, []);

  useEffect(() => {
    if (selectedIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIdx(null);
      if (e.key === "ArrowRight") setSelectedIdx((prev) => (prev === null ? 0 : (prev + 1) % industries.length));
      if (e.key === "ArrowLeft")
        setSelectedIdx((prev) => (prev === null ? 0 : (prev - 1 + industries.length) % industries.length));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedIdx]);

  const activeIndustry = selectedIdx !== null ? industries[selectedIdx] : null;
  const activeAccent = selectedIdx !== null ? ACCENTS[selectedIdx % ACCENTS.length] : null;
  const activeImage = selectedIdx !== null ? INDUSTRY_IMAGES[selectedIdx] : null;

  return (
    <>
      <section ref={trackRef} className="ind-track" aria-labelledby="industries-hero-title">
        <div ref={stickyRef} className="ind-sticky">
          <div ref={stageRef} className="ind-stage">
            <div className="ind-center">
              <span className="ind-eyebrow">
                <span className="ind-eyebrow__dot" aria-hidden="true" />
                Industries
              </span>
              <h1 id="industries-hero-title" className="ind-title">
                Different worlds.
                <em className="gradient-text">One creative mindset.</em>
              </h1>
              <p className="ind-lede">
                Every business faces a different challenge. We build marketing approaches around the audience, the
                industry and the decision you want people to make. Explore the sectors we aim to support.
              </p>
              <div className="ind-hint" aria-hidden="true">
                <span>Scroll to form arch</span>
                <span className="ind-progress-pill">
                  <span ref={fillRef} className="ind-progress-fill" />
                </span>
                <span>Click any card</span>
              </div>
            </div>

            <ul className="ind-arch" aria-label="Sectors we aim to support">
              {industries.map((industry, index) => {
                const accent = ACCENTS[index % ACCENTS.length];
                return (
                  <li
                    key={industry.slug}
                    id={industry.slug}
                    ref={(el) => {
                      slotRefs.current[index] = el;
                    }}
                    className="ind-card-slot"
                    data-industry-card={index}
                    data-side={index >= 5 ? "right" : "left"}
                    style={
                      {
                        "--ind-accent": accent.border,
                        "--ind-glow": accent.glow,
                      } as React.CSSProperties
                    }
                  >
                    <button
                      type="button"
                      className="ind-card-btn"
                      onClick={() => setSelectedIdx(index)}
                      aria-label={`Inspect ${industry.name}`}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={INDUSTRY_IMAGES[index]}
                        alt=""
                        aria-hidden="true"
                        className="ind-card-img"
                        loading={index < 4 ? "eager" : "lazy"}
                        decoding="async"
                      />
                      <div className="ind-card-shade" aria-hidden="true" />
                      <div className="ind-card-label">
                        <h2 className="ind-card-name">{industry.name}</h2>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </section>

      {activeIndustry && activeAccent && activeImage && selectedIdx !== null && (
        <div
          className="ind-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-labelledby="ind-modal-title"
          onClick={(e) => {
            if (e.target === e.currentTarget) setSelectedIdx(null);
          }}
        >
          <div className="ind-modal-shell">
            <article
              key={activeIndustry.slug}
              className="ind-modal-card"
              style={
                {
                  "--ind-accent": activeAccent.border,
                  "--ind-glow": activeAccent.glow,
                } as React.CSSProperties
              }
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeImage}
                alt=""
                aria-hidden="true"
                className="ind-modal-bg"
              />
              <div className="ind-modal-scrim" aria-hidden="true" />

              <div className="ind-modal-top">
                <span className="ind-modal-badge">
                  {String(selectedIdx + 1).padStart(2, "0")} / 10 Sector
                </span>
                <button
                  type="button"
                  className="ind-modal-close"
                  onClick={() => setSelectedIdx(null)}
                  aria-label="Close industry details"
                >
                  ×
                </button>
              </div>

              <div className="ind-modal-body">
                <div className="ind-modal-thumb">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={activeImage} alt={activeIndustry.name} />
                </div>
                <h2 id="ind-modal-title" className="ind-modal-title">
                  {activeIndustry.name}
                </h2>
                <p className="ind-modal-desc">{activeIndustry.description}</p>
              </div>

              <div className="ind-modal-foot">
                <div className="ind-modal-nav">
                  <button
                    type="button"
                    aria-label="Previous sector"
                    onClick={() =>
                      setSelectedIdx((selectedIdx - 1 + industries.length) % industries.length)
                    }
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    aria-label="Next sector"
                    onClick={() => setSelectedIdx((selectedIdx + 1) % industries.length)}
                  >
                    →
                  </button>
                </div>

                <Link href="/contact" className="ind-modal-cta">
                  Explore approach <span aria-hidden="true">→</span>
                </Link>
              </div>
            </article>
          </div>
        </div>
      )}
    </>
  );
}
