"use client";

import { useEffect } from "react";
import { REDUCED_QUERY } from "./motionState";

const DESKTOP_STACK_QUERY = "(min-width:861px)";
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const MOBILE_GRID_QUERY = "(max-width:960px)";
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

type TrackMetrics = {
  trackTop: number;
  trackHeight: number;
  stickyHeight: number;
  stickyTop: number;
  maxScroll: number;
  gap: number;
  gridWidth: number;
  stepX: number;
  stepY: number;
  isSticky: boolean;
};

/**
 * Homepage scroll & 3D section choreography with frame-rate-independent
 * exponential scroll damping (120fps fluid inertia) and cached layout geometry:
 * 1. Sticky depth-stacking for the 3 capability cards.
 * 2. Pinned 3D deep-space one-by-one card assembly for the 8 discipline cards +
 *    interactive 3D pointer tilt on hover.
 * 3. Scroll-driven stacked left-to-right card deck deal for Three Promises.
 */
export function SectionMotion() {
  useEffect(() => {
    const reduced = matchMedia(REDUCED_QUERY);
    const desktop = matchMedia(DESKTOP_STACK_QUERY);
    const mobileGrid = matchMedia(MOBILE_GRID_QUERY);
    const finePointer = matchMedia(FINE_POINTER_QUERY);

    const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-stack-card]"));
    const stackList = document.querySelector<HTMLElement>(".cn-stack-list");
    const disciplineGrid = document.querySelector<HTMLElement>("[data-discipline-grid]");
    const disciplinesTrack = document.querySelector<HTMLElement>("[data-disciplines-track]");
    const disciplinesSticky = document.querySelector<HTMLElement>("[data-disciplines-sticky]");
    const disciplineCards = Array.from(
      document.querySelectorAll<HTMLElement>("[data-discipline-card]"),
    );
    const tiltLinks = Array.from(document.querySelectorAll<HTMLElement>(".cn-glow-link"));

    const promisesTrack = document.querySelector<HTMLElement>("[data-promises-track]");
    const promisesSticky = document.querySelector<HTMLElement>("[data-promises-sticky]");
    const promisesGrid = document.querySelector<HTMLElement>("[data-promises-grid]");
    const promiseCards = Array.from(document.querySelectorAll<HTMLElement>("[data-promise-card]"));
    const promisesFill = document.querySelector<HTMLElement>("[data-promises-fill]");
    const promisesSpark = document.querySelector<HTMLElement>("[data-promises-spark]");
    const promisePips = Array.from(document.querySelectorAll<HTMLElement>("[data-promise-pip]"));

    let raf = 0;
    let lastNow = 0;
    let smoothY = window.scrollY || 0;
    let vh = window.innerHeight || 900;
    let stackCardTops: number[] = [];
    let stackHeight = 0;
    let stackStickyTop = 96;
    let discMetrics: TrackMetrics | null = null;
    let promMetrics: TrackMetrics | null = null;

    function resetStackCards() {
      for (const card of cards) {
        card.style.transform = "";
        card.style.filter = "";
        card.style.opacity = "";
      }
    }

    function resetDisciplineCards() {
      for (const item of disciplineCards) {
        item.style.transform = "";
        item.style.opacity = "";
        item.style.filter = "";
        item.style.zIndex = "";
        item.style.removeProperty("--land");
      }
      for (const link of tiltLinks) {
        link.style.removeProperty("--tilt-rx");
        link.style.removeProperty("--tilt-ry");
      }
    }

    function resetPromises() {
      for (const card of promiseCards) {
        card.style.transform = "";
        card.style.opacity = "";
        card.style.removeProperty("--line-p");
      }
      if (promisesFill) promisesFill.style.transform = "";
      if (promisesSpark) promisesSpark.style.left = "";
      for (const pip of promisePips) pip.setAttribute("data-active", "true");
    }

    function measure() {
      vh = window.innerHeight || 900;
      const scrollNow = window.scrollY || 0;

      if (cards.length > 0 && stackList) {
        stackStickyTop = parseFloat(getComputedStyle(cards[0]).top) || 96;
        const rowGap = parseFloat(getComputedStyle(stackList).rowGap) || 40;
        let curTop = stackList.getBoundingClientRect().top + scrollNow;
        stackCardTops = cards.map((card) => {
          const top = curTop;
          curTop += (card.offsetHeight || 420) + rowGap;
          return top;
        });
        stackHeight = cards[0].offsetHeight || 420;
      }

      if (disciplinesTrack && disciplinesSticky && disciplineGrid) {
        const trackRect = disciplinesTrack.getBoundingClientRect();
        const gRect = disciplineGrid.getBoundingClientRect();
        const stickyCS = getComputedStyle(disciplinesSticky);
        const gap = parseFloat(getComputedStyle(disciplineGrid).columnGap) || 16;
        discMetrics = {
          trackTop: trackRect.top + scrollNow,
          trackHeight: disciplinesTrack.offsetHeight,
          stickyHeight: disciplinesSticky.offsetHeight,
          stickyTop: parseFloat(stickyCS.top) || 0,
          maxScroll: Math.max(1, disciplinesTrack.offsetHeight - disciplinesSticky.offsetHeight),
          gap,
          gridWidth: gRect.width,
          stepX: (gRect.width + gap) / 4,
          stepY: (gRect.height + gap) / 2,
          isSticky: stickyCS.position === "sticky",
        };
      }

      if (promisesTrack && promisesSticky && promisesGrid) {
        const trackRect = promisesTrack.getBoundingClientRect();
        const stickyCS = getComputedStyle(promisesSticky);
        const gap = parseFloat(getComputedStyle(promisesGrid).columnGap) || 36;
        const gridW = promisesGrid.clientWidth;
        promMetrics = {
          trackTop: trackRect.top + scrollNow,
          trackHeight: promisesTrack.offsetHeight,
          stickyHeight: promisesSticky.offsetHeight,
          stickyTop: parseFloat(stickyCS.top) || 88,
          maxScroll: Math.max(1, promisesTrack.offsetHeight - promisesSticky.offsetHeight),
          gap,
          gridWidth: gridW,
          stepX: (gridW + gap) / 3,
          stepY: 0,
          isSticky: desktop.matches,
        };
      }
    }

    function applyFrame(sy: number) {
      if (reduced.matches) {
        resetStackCards();
        resetDisciplineCards();
        resetPromises();
        return;
      }

      // 1. Sticky 3D stack cards (pure GPU scale + rotateX + opacity, zero layout reads)
      if (!desktop.matches || cards.length < 2 || stackCardTops.length < cards.length) {
        resetStackCards();
      } else {
        for (let i = 0; i < cards.length; i++) {
          const card = cards[i];
          if (i === cards.length - 1) {
            const cardVisualTop = Math.min(stackStickyTop, stackCardTops[i] - sy);
            const out = clamp((-cardVisualTop - vh * 0.08) / (vh * 0.75));
            if (out <= 0.001) {
              card.style.transform = "";
              card.style.opacity = "";
              continue;
            }
            const scale = 1 - out * 0.16;
            const rotateX = out * 7;
            card.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
            card.style.opacity = (1 - out * 0.42).toFixed(3);
            continue;
          }

          const nextCurrentTop = Math.max(stackStickyTop, stackCardTops[i + 1] - sy);
          const overlap = clamp((vh - nextCurrentTop) / Math.max(1, vh - stackStickyTop));
          if (overlap <= 0.001) {
            card.style.transform = "";
            card.style.opacity = "";
            continue;
          }
          const scale = 1 - overlap * 0.24;
          const rotateX = overlap * 8;
          const opacity = 1 - overlap * 0.62;
          card.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          card.style.opacity = opacity.toFixed(3);
          void stackHeight;
        }
      }

      // 2a. Pinned 3D one-by-one deep-space assembly for 8 discipline cards
      if (discMetrics && disciplineCards.length > 0 && discMetrics.isSticky) {
        const trackTopView = discMetrics.trackTop - sy;
        const lead = vh * 0.22;
        const p = clamp((discMetrics.stickyTop + lead - trackTopView) / (discMetrics.maxScroll + lead));

        const count = disciplineCards.length;
        const span = 0.2;
        const step = (0.9 - span) / (count - 1);

        for (let i = 0; i < count; i++) {
          const item = disciplineCards[i];
          const col = i % 4;
          const row = Math.floor(i / 4);
          const t = smooth((p - 0.02 - i * step) / span);
          const rem = 1 - t;

          const land = t > 0.6 ? Math.sin(((t - 0.6) / 0.4) * Math.PI) : 0;
          item.style.setProperty("--land", land.toFixed(3));

          if (rem <= 0.001) {
            item.style.transform = "";
            item.style.opacity = "1";
            item.style.filter = "";
            item.style.zIndex = "";
            continue;
          }

          const dx = (1.5 - col) * discMetrics.stepX;
          const dy = (0.5 - row) * discMetrics.stepY;
          const ease = rem * rem;
          const tx = dx * ease;
          const ty = dy * ease + 60 * rem;
          const tz = -1050 * rem;
          const rx = 62 * rem;
          const ry = (col < 2 ? -1 : 1) * 38 * rem;
          const rz = (i % 2 === 0 ? -1 : 1) * 10 * rem;
          const sc = 1 - 0.18 * rem;

          item.style.transform = `translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) rotateZ(${rz.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
          item.style.opacity = clamp(t * 1.7).toFixed(3);
          const blur = rem > 0.2 ? rem * 5.5 : 0;
          item.style.filter = blur > 0.2 ? `blur(${blur.toFixed(1)}px)` : "";
          item.style.zIndex = String(10 + i);
        }
      } else if (discMetrics && disciplineCards.length > 0) {
        // 2b. Compact viewport fallback: smooth opposing-row 3D glide
        const isCompact = mobileGrid.matches;
        const maxShift = isCompact ? 76 : 165;
        const maxDepth = isCompact ? 75 : 135;
        const maxYaw = isCompact ? 15 : 24;
        const maxPitch = isCompact ? 7 : 11;
        const gridTopView = discMetrics.trackTop - sy;
        const gridH = discMetrics.stickyHeight;

        for (let i = 0; i < disciplineCards.length; i++) {
          const item = disciplineCards[i];
          const isTopRow = i < 4;
          const col = i % 4;
          const rowFrac = isCompact ? (i + 0.5) / disciplineCards.length : isTopRow ? 0.35 : 0.78;
          const rowY = gridTopView + gridH * rowFrac;

          const raw = clamp((vh * 1.02 - rowY) / (vh * 0.3));
          const order = isTopRow ? col : 3 - col;
          const stagger = isCompact ? 0 : order * 0.075;
          const span = isCompact ? 1 : 1 - 3 * 0.075;
          const p = smooth((raw - stagger) / span);
          const rem = 1 - p;

          item.style.zIndex = "";
          item.style.removeProperty("--land");
          if (rem <= 0.001) {
            item.style.transform = "";
            item.style.opacity = "1";
            item.style.filter = "";
            continue;
          }

          const dir = isTopRow ? -1 : 1;
          const tx = dir * rem * maxShift;
          const ty = rem * 22;
          const tz = -rem * maxDepth;
          const ry = -dir * rem * maxYaw;
          const rx = rem * maxPitch;
          const sc = 1 - rem * 0.06;

          item.style.transform = `perspective(1100px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
          item.style.opacity = clamp(p * 1.35).toFixed(3);
        }
      }

      // 3. Scroll-driven stacked left-to-right progress deal for Three Promises
      if (promMetrics && promiseCards.length === 3) {
        const trackTopView = promMetrics.trackTop - sy;

        if (desktop.matches) {
          const p = clamp((promMetrics.stickyTop - trackTopView) / promMetrics.maxScroll);
          const peekX = 16;
          const peekY = 7;

          const p1 = smooth((p - 0.02) / 0.44);
          const rem1 = 1 - p1;
          const p2 = smooth((p - 0.48) / 0.44);
          const rem2 = 1 - p2;

          const c0 = promiseCards[0];
          const line0 = clamp(0.35 + (p / 0.18) * 0.65);
          c0.style.transform = "translate3d(0, 0, 0)";
          c0.style.opacity = "1";
          c0.style.setProperty("--line-p", line0.toFixed(3));

          const c1 = promiseCards[1];
          const tx1 = (-promMetrics.stepX + peekX) * rem1;
          const ty1 = peekY * rem1;
          const sc1 = 1 - 0.045 * rem1;
          const rot1 = 1.15 * rem1;
          const op1 = 1 - 0.22 * rem1;
          c1.style.transform =
            rem1 <= 0.001
              ? "translate3d(0, 0, 0)"
              : `translate3d(${tx1.toFixed(1)}px, ${ty1.toFixed(1)}px, 0) scale(${sc1.toFixed(3)}) rotate(${rot1.toFixed(2)}deg)`;
          c1.style.opacity = op1.toFixed(3);
          c1.style.setProperty("--line-p", p1.toFixed(3));

          const c2 = promiseCards[2];
          const tx2 = (-promMetrics.stepX + peekX) * (rem1 + rem2);
          const ty2 = peekY * (rem1 + rem2);
          const sc2 = 1 - 0.045 * (rem1 + rem2);
          const rot2 = 1.15 * (rem1 + rem2);
          const op2 = 1 - 0.24 * rem1 - 0.22 * rem2;
          c2.style.transform =
            rem1 + rem2 <= 0.001
              ? "translate3d(0, 0, 0)"
              : `translate3d(${tx2.toFixed(1)}px, ${ty2.toFixed(1)}px, 0) scale(${sc2.toFixed(3)}) rotate(${rot2.toFixed(2)}deg)`;
          c2.style.opacity = op2.toFixed(3);
          c2.style.setProperty("--line-p", p2.toFixed(3));

          const railP = clamp(0.08 + 0.92 * smooth(p / 0.92));
          if (promisesFill) promisesFill.style.transform = `scaleX(${railP.toFixed(4)})`;
          if (promisesSpark) promisesSpark.style.left = `${(railP * 100).toFixed(2)}%`;
          if (promisePips[0]) promisePips[0].setAttribute("data-active", "true");
          if (promisePips[1]) promisePips[1].setAttribute("data-active", p1 > 0.45 ? "true" : "false");
          if (promisePips[2]) promisePips[2].setAttribute("data-active", p2 > 0.45 ? "true" : "false");
        } else {
          const p = clamp((vh * 0.88 - trackTopView) / Math.max(1, promMetrics.trackHeight * 0.78));
          const railP = clamp(0.08 + 0.92 * p);
          if (promisesFill) promisesFill.style.transform = `scaleX(${railP.toFixed(4)})`;
          if (promisesSpark) promisesSpark.style.left = `${(railP * 100).toFixed(2)}%`;

          for (let i = 0; i < 3; i++) {
            const card = promiseCards[i];
            const cp = smooth((p - i * 0.24) / 0.42);
            const rem = 1 - cp;
            card.style.transform =
              rem <= 0.001 ? "" : `translate3d(${(-64 * rem).toFixed(1)}px, 0, 0)`;
            card.style.opacity = (0.25 + 0.75 * cp).toFixed(3);
            card.style.setProperty("--line-p", cp.toFixed(3));
            if (promisePips[i]) {
              promisePips[i].setAttribute("data-active", cp > 0.45 || i === 0 ? "true" : "false");
            }
          }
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
      if (reduced.matches || Math.abs(diff) < 0.35) {
        smoothY = targetY;
      } else {
        const k = 1 - Math.exp(-16 * dt);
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

    const cleanups: (() => void)[] = [];
    for (const link of tiltLinks) {
      const onMove = (e: PointerEvent) => {
        if (reduced.matches || !finePointer.matches) return;
        const r = link.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const nx = (e.clientX - r.left) / r.width - 0.5;
        const ny = (e.clientY - r.top) / r.height - 0.5;
        link.style.setProperty("--tilt-ry", `${(nx * 13).toFixed(2)}deg`);
        link.style.setProperty("--tilt-rx", `${(-ny * 11).toFixed(2)}deg`);
      };
      const onLeave = () => {
        link.style.setProperty("--tilt-ry", "0deg");
        link.style.setProperty("--tilt-rx", "0deg");
      };
      link.addEventListener("pointermove", onMove, { passive: true });
      link.addEventListener("pointerleave", onLeave);
      cleanups.push(() => {
        link.removeEventListener("pointermove", onMove);
        link.removeEventListener("pointerleave", onLeave);
      });
    }

    measure();
    applyFrame(smoothY);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    reduced.addEventListener("change", onResize);
    desktop.addEventListener("change", onResize);
    mobileGrid.addEventListener("change", onResize);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", onResize);
      reduced.removeEventListener("change", onResize);
      desktop.removeEventListener("change", onResize);
      mobileGrid.removeEventListener("change", onResize);
      cleanups.forEach((fn) => fn());
      resetStackCards();
      resetDisciplineCards();
      resetPromises();
    };
  }, []);

  return null;
}
