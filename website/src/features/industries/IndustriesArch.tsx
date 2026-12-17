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

const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

export function IndustriesArch() {
  const trackRef = useRef<HTMLElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const slotRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  useEffect(() => {
    const reduced = matchMedia(REDUCED_QUERY);
    const desktop = matchMedia("(min-width: 901px)");

    let raf = 0;
    let lastNow = 0;
    let smoothY = window.scrollY || 0;
    let trackTop = 0;
    let maxScroll = 1;
    let stageW = 1280;
    let stageH = 760;

    function measure() {
      const track = trackRef.current;
      const sticky = stickyRef.current;
      if (!track || !sticky) return;
      const scrollNow = window.scrollY || 0;
      trackTop = track.getBoundingClientRect().top + scrollNow;
      maxScroll = Math.max(1, track.offsetHeight - sticky.offsetHeight);
      stageW = Math.min(1360, sticky.clientWidth || window.innerWidth);
      stageH = sticky.clientHeight || window.innerHeight;
    }

    function applyFrame(sy: number) {
      const slots = slotRefs.current;
      if (!desktop.matches) {
        // Mobile / tablet: 3D depth unfold per card in 2-col grid
        const vh = window.innerHeight || 844;
        for (let i = 0; i < slots.length; i++) {
          const el = slots[i];
          if (!el) continue;
          if (reduced.matches) {
            el.style.transform = "";
            el.style.opacity = "";
            continue;
          }
          const rect = el.getBoundingClientRect();
          const enter = smooth((vh * 1.02 - rect.top) / (vh * 0.45));
          const rem = 1 - enter;
          const dir = i % 2 === 0 ? -1 : 1;
          el.style.transform =
            rem <= 0.005
              ? "translate3d(0, 0, 0)"
              : `perspective(900px) translate3d(${(dir * rem * 22).toFixed(1)}px, ${(rem * 28).toFixed(1)}px, ${(-rem * 80).toFixed(1)}px) rotateY(${(-dir * rem * 12).toFixed(1)}deg) scale(${(1 - rem * 0.08).toFixed(3)})`;
          el.style.opacity = (0.35 + enter * 0.65).toFixed(3);
        }
        return;
      }

      // Desktop: Right-to-left 3D sweep into a 10-card semicircle arch above/flanking the center copy
      const p = reduced.matches ? 1 : clamp((sy - trackTop) / maxScroll);
      if (fillRef.current) {
        fillRef.current.style.transform = `scaleX(${(0.14 + 0.86 * p).toFixed(3)})`;
      }

      const count = industries.length;
      // Arch geometry framing the center headline cleanly with generous breathing room
      const rx = Math.min(635, stageW * 0.46);
      const ry = Math.min(365, stageH * 0.42);
      const archCenterY = Math.min(172, stageH * 0.195);

      for (let i = 0; i < count; i++) {
        const el = slots[i];
        if (!el) continue;

        // Final target angle along upper semicircle: -78deg (left) -> +78deg (right)
        const targetDeg = -78 + (i / (count - 1)) * 156;
        // Cards start queued on the right (+115deg .. +185deg) and sweep right-to-left into the arch
        // First 4 cards are already partially visible on load (p = 0) so the hero feels alive immediately
        const cardDelay = i * 0.055;
        const cardDur = 0.48;
        const localP = reduced.matches ? 1 : smooth((p + 0.14 - cardDelay) / cardDur);

        const startDeg = 104 + i * 11;
        const deg = startDeg + (targetDeg - startDeg) * localP;
        const rad = (deg * Math.PI) / 180;

        const x = Math.sin(rad) * rx;
        const y = -Math.cos(rad) * ry + archCenterY;
        const z = (1 - Math.abs(deg) / 90) * 60 - (1 - localP) * 260;
        const rotZ = deg * 0.48;
        const rotY = -deg * 0.24 - (1 - localP) * 32;
        const rotX = (1 - localP) * 14;
        const scale = 0.82 + 0.18 * localP;
        const op = clamp(localP * 1.45);

        el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotY.toFixed(2)}deg) rotateX(${rotX.toFixed(2)}deg) rotateZ(${rotZ.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
        el.style.opacity = op.toFixed(3);
        el.style.zIndex = String(Math.round(10 + Math.cos(rad) * 10));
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
      if (reduced.matches || Math.abs(diff) < 0.35) {
        smoothY = targetY;
      } else {
        const k = 1 - Math.exp(-15 * dt);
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
    desktop.addEventListener("change", onResize);
    reduced.addEventListener("change", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      desktop.removeEventListener("change", onResize);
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

  return (
    <>
      <section ref={trackRef} className="ind-track" aria-labelledby="industries-hero-title">
        <div ref={stickyRef} className="ind-sticky">
          <div className="ind-stage">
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
                        src={`/industries/${industry.slug}.jpg`}
                        alt=""
                        aria-hidden="true"
                        className="ind-card-img"
                        loading="eager"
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

      {activeIndustry && activeAccent && selectedIdx !== null && (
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
                src={`/industries/${activeIndustry.slug}.jpg`}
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
                  <img src={`/industries/${activeIndustry.slug}.jpg`} alt={activeIndustry.name} />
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
