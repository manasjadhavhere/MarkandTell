"use client";

import type { CSSProperties } from "react";
import { useEffect, useRef } from "react";
import styles from "./MethodTimeline.module.css";

export type MethodStep = {
  letter: string;
  title: string;
  text: string;
};

const STEP_ACCENTS = ["#eb9191", "#c8ec85", "#828ef5", "#e66464"] as const;
const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const clamp = (x: number) => Math.max(0, Math.min(1, x));

/**
 * Scroll-scrubbed vertical timeline for "The MarkandTell Method" (inspired by
 * adsorb.io/services, tuned to compact 2-line steps with a continuous glowing
 * vertical progress line and node dots).
 */
export function MethodTimeline({ steps }: { steps: MethodStep[] }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const railRef = useRef<HTMLDivElement>(null);
  const fillRef = useRef<HTMLDivElement>(null);
  const sparkRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const dotRefs = useRef<(HTMLSpanElement | null)[]>([]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const rail = railRef.current;
    const fill = fillRef.current;
    const spark = sparkRef.current;
    if (!wrap || !rail || !fill || !spark) return;

    const reduced = window.matchMedia(REDUCED_QUERY);
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    let dotDocYs: number[] = [];
    let railTopDoc = 0;
    let railHeight = 1;
    let raf = 0;
    let lastNow = 0;
    let smoothY = window.scrollY || 0;
    let vh = window.innerHeight || 900;

    function measure() {
      if (!wrap || !rail) return;
      vh = window.innerHeight || 900;
      const sy = window.scrollY || 0;
      const wrapRect = wrap.getBoundingClientRect();
      const wrapDocTop = wrapRect.top + sy;

      dotDocYs = dotRefs.current.map((dot) => {
        if (!dot) return wrapDocTop;
        const r = dot.getBoundingClientRect();
        return r.top + sy + r.height * 0.5;
      });

      if (dotDocYs.length >= 2) {
        const firstY = dotDocYs[0];
        const lastY = dotDocYs[dotDocYs.length - 1];
        railTopDoc = firstY;
        railHeight = Math.max(1, lastY - firstY);
        rail.style.top = `${(firstY - wrapDocTop).toFixed(1)}px`;
        rail.style.bottom = "auto";
        rail.style.height = `${railHeight.toFixed(1)}px`;
      }
    }

    function apply(sy: number) {
      if (reduced.matches) {
        if (fill) fill.style.transform = "scaleY(1)";
        for (const row of rowRefs.current) row?.setAttribute("data-active", "true");
        return;
      }

      if (sy + vh * 1.4 < railTopDoc || sy - vh * 0.4 > railTopDoc + railHeight) {
        return;
      }

      // Focal line sits around ~56% down the viewport so nodes illuminate right as you read them
      const focalDocY = sy + vh * 0.56;
      const p = clamp((focalDocY - railTopDoc) / railHeight);
      if (fill) fill.style.transform = `scaleY(${p.toFixed(4)})`;
      if (spark) spark.style.top = `${(p * 100).toFixed(2)}%`;

      for (let i = 0; i < rowRefs.current.length; i++) {
        const row = rowRefs.current[i];
        if (!row) continue;
        const dotY = dotDocYs[i] ?? railTopDoc;
        const nextVal = i === 0 || focalDocY >= dotY - 12 ? "true" : "false";
        if (row.getAttribute("data-active") !== nextVal) {
          row.setAttribute("data-active", nextVal);
        }
      }
    }

    function step(now: number) {
      raf = 0;
      if (document.hidden) return;
      const targetY = window.scrollY || 0;
      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
      lastNow = now;

      const diff = targetY - smoothY;
      const rate = !finePointer.matches ? 24 : 16;
      if (reduced.matches || Math.abs(diff) < 0.35) {
        smoothY = targetY;
      } else {
        const k = 1 - Math.exp(-rate * dt);
        smoothY += diff * k;
        raf = requestAnimationFrame(step);
      }
      apply(smoothY);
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
      apply(smoothY);
    };

    measure();
    apply(smoothY);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    reduced.addEventListener("change", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      reduced.removeEventListener("change", onResize);
    };
  }, [steps.length]);

  const scrollToStep = (index: number) => {
    const row = rowRefs.current[index];
    if (!row) return;
    const vh = window.innerHeight || 900;
    const rect = row.getBoundingClientRect();
    const targetTop = window.scrollY + rect.top - vh * 0.42;
    window.scrollTo({
      top: Math.max(0, targetTop),
      behavior: window.matchMedia(REDUCED_QUERY).matches ? "auto" : "smooth",
    });
  };

  return (
    <div ref={wrapRef} className={styles.timeline} data-method-timeline>
      <div ref={railRef} className={styles.rail} aria-hidden="true">
        <div ref={fillRef} className={styles.railFill} data-method-fill />
        <div ref={sparkRef} className={styles.railSpark} data-method-spark />
      </div>

      <ol className={styles.list}>
        {steps.map((step, index) => {
          const accent = STEP_ACCENTS[index % STEP_ACCENTS.length];
          return (
            <li
              key={`${step.letter}-${index}`}
              ref={(el) => {
                rowRefs.current[index] = el;
              }}
              className={styles.row}
              data-method-step={index}
              data-active={index === 0 ? "true" : "false"}
              style={{ "--step-accent": accent } as CSSProperties}
            >
              <button
                type="button"
                className={styles.nodeCell}
                onClick={() => scrollToStep(index)}
                aria-label={`Jump to Step 0${index + 1}: ${step.title}`}
              >
                <span
                  ref={(el) => {
                    dotRefs.current[index] = el;
                  }}
                  className={styles.dot}
                  aria-hidden="true"
                />
                <span className={styles.nodeLabel}>{step.title}</span>
              </button>

              <div className={styles.stepBody}>
                <div className={styles.stepTop}>
                  <svg className={styles.orb} viewBox="0 0 28 28" fill="none" aria-hidden="true">
                    <circle cx="14" cy="14" r="11" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 4" />
                    <circle cx="14" cy="14" r="5" stroke="currentColor" strokeWidth="1.2" />
                  </svg>
                  <span className={styles.letter} aria-hidden="true">
                    {step.letter}
                  </span>
                  <span className={`mono ${styles.pill}`}>Step 0{index + 1}</span>
                </div>
                <h3 className={styles.title}>
                  <span className="visually-hidden">{step.letter} — </span>
                  {step.title}
                </h3>
                <p className={styles.copy}>{step.text}</p>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
