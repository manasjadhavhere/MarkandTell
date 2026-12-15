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

/**
 * Homepage scroll & 3D section choreography:
 * 1. Sticky depth-stacking effect for the 3 capability cards.
 * 2. 3D opposing-row entrance for the 8 discipline cards (top 4 glide & rotate
 *    in 3D from the left; bottom 4 glide & rotate in 3D from the right) plus
 *    interactive 3D pointer tilt on hover.
 */
export function SectionMotion() {
  useEffect(() => {
    const reduced = matchMedia(REDUCED_QUERY);
    const desktop = matchMedia(DESKTOP_STACK_QUERY);
    const mobileGrid = matchMedia(MOBILE_GRID_QUERY);
    const finePointer = matchMedia(FINE_POINTER_QUERY);

    const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-stack-card]"));
    const disciplineGrid = document.querySelector<HTMLElement>("[data-discipline-grid]");
    const disciplinesTrack = document.querySelector<HTMLElement>("[data-disciplines-track]");
    const disciplinesSticky = document.querySelector<HTMLElement>("[data-disciplines-sticky]");
    const disciplineCards = Array.from(
      document.querySelectorAll<HTMLElement>("[data-discipline-card]"),
    );
    const tiltLinks = Array.from(
      document.querySelectorAll<HTMLElement>(".cn-glow-link"),
    );

    const promisesTrack = document.querySelector<HTMLElement>("[data-promises-track]");
    const promisesSticky = document.querySelector<HTMLElement>("[data-promises-sticky]");
    const promisesGrid = document.querySelector<HTMLElement>("[data-promises-grid]");
    const promiseCards = Array.from(
      document.querySelectorAll<HTMLElement>("[data-promise-card]"),
    );
    const promisesFill = document.querySelector<HTMLElement>("[data-promises-fill]");
    const promisesSpark = document.querySelector<HTMLElement>("[data-promises-spark]");
    const promisePips = Array.from(
      document.querySelectorAll<HTMLElement>("[data-promise-pip]"),
    );

    let raf = 0;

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

    function update() {
      raf = 0;
      if (reduced.matches) {
        resetStackCards();
        resetDisciplineCards();
        resetPromises();
        return;
      }

      const vh = window.innerHeight || 900;

      // 1. Sticky 3D stack cards (desktop only)
      if (!desktop.matches || cards.length < 2) {
        resetStackCards();
      } else {
        for (let i = 0; i < cards.length; i++) {
          const card = cards[i];
          const next = cards[i + 1];
          if (!next) {
            const rect = card.getBoundingClientRect();
            const out = clamp((-rect.top - vh * 0.08) / (vh * 0.75));
            const scale = 1 - out * 0.2;
            const rotateX = out * 7;
            const blur = out * 3.5;
            card.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
            card.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "";
            card.style.opacity = String(1 - out * 0.45);
            continue;
          }

          const nextRect = next.getBoundingClientRect();
          const overlap = clamp((vh - nextRect.top) / (vh * 0.88));
          const scale = 1 - overlap * 0.3;
          const rotateX = overlap * 8.5;
          const blur = overlap * 5;
          const opacity = 1 - overlap * 0.65;
          card.style.transform = `perspective(1200px) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
          card.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "";
          card.style.opacity = String(opacity.toFixed(3));
        }
      }

      // 2a. Pinned 3D "deal from deep space": while the section is pinned, each
      //     card flies one by one out of the depth of the grid's vanishing point
      //     (tilted, spinning, blurred) and lands flat into its slot in the row.
      const pinnedDeal =
        disciplineGrid &&
        disciplinesTrack &&
        disciplinesSticky &&
        disciplineCards.length > 0 &&
        getComputedStyle(disciplinesSticky).position === "sticky";

      if (pinnedDeal) {
        const tRect = disciplinesTrack!.getBoundingClientRect();
        const stickyTop = parseFloat(getComputedStyle(disciplinesSticky!).top) || 0;
        const lead = vh * 0.22; // first card starts arriving just before the pin engages
        const maxScroll = Math.max(1, tRect.height - disciplinesSticky!.offsetHeight);
        const p = clamp((stickyTop + lead - tRect.top) / (maxScroll + lead));

        const gRect = disciplineGrid!.getBoundingClientRect();
        const gap = parseFloat(getComputedStyle(disciplineGrid!).columnGap) || 16;
        const stepX = (gRect.width + gap) / 4;
        const stepY = (gRect.height + gap) / 2;
        const count = disciplineCards.length;
        const span = 0.2;
        const step = (0.9 - span) / (count - 1);

        for (let i = 0; i < count; i++) {
          const item = disciplineCards[i];
          const col = i % 4;
          const row = Math.floor(i / 4);
          const t = smooth((p - 0.02 - i * step) / span);
          const rem = 1 - t;

          // Gentle landing pulse on the glow border as the card settles
          const land = t > 0.6 ? Math.sin(((t - 0.6) / 0.4) * Math.PI) : 0;
          item.style.setProperty("--land", land.toFixed(3));

          if (rem <= 0.001) {
            item.style.transform = "";
            item.style.opacity = "1";
            item.style.filter = "";
            item.style.zIndex = "";
            continue;
          }

          // Start at the grid's vanishing centre, deep behind the screen
          const dx = (1.5 - col) * stepX;
          const dy = (0.5 - row) * stepY;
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
          const blur = rem * 7;
          item.style.filter = blur > 0.1 ? `blur(${blur.toFixed(2)}px)` : "";
          item.style.zIndex = String(10 + i);
        }
      }

      // 2b. Fallback (tablet/mobile/short screens): 3D opposing-row entrance
      if (!pinnedDeal && disciplineGrid && disciplineCards.length > 0) {
        const gRect = disciplineGrid.getBoundingClientRect();
        const isCompact = mobileGrid.matches;
        const maxShift = isCompact ? 76 : 165;
        const maxDepth = isCompact ? 75 : 135;
        const maxYaw = isCompact ? 15 : 24;
        const maxPitch = isCompact ? 7 : 11;

        for (let i = 0; i < disciplineCards.length; i++) {
          const item = disciplineCards[i];
          const isTopRow = i < 4;
          const col = i % 4;
          // Measure row center from untransformed grid rect to avoid feedback jitter
          const rowFrac = isCompact ? (i + 0.5) / disciplineCards.length : isTopRow ? 0.24 : 0.76;
          const rowY = gRect.top + gRect.height * rowFrac;

          // Scroll progress from entering at bottom of viewport (1.02 vh) to settling flat (0.72 vh)
          const raw = clamp((vh * 1.02 - rowY) / (vh * 0.3));
          // Top row cascades left-to-right (0..3); bottom row cascades right-to-left (7..4)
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

          const dir = isTopRow ? -1 : 1; // -1: from left, +1: from right
          const tx = dir * rem * maxShift;
          const ty = rem * 22;
          const tz = -rem * maxDepth;
          const ry = -dir * rem * maxYaw;
          const rx = rem * maxPitch;
          const sc = 1 - rem * 0.06;
          const alpha = clamp(p * 1.35);

          item.style.transform = `perspective(1100px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) rotateX(${rx.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
          item.style.opacity = alpha.toFixed(3);
        }
      }

      // 3. Scroll-driven stacked left-to-right progress deal for Three Promises
      if (promisesTrack && promisesSticky && promisesGrid && promiseCards.length === 3) {
        const trackRect = promisesTrack.getBoundingClientRect();

        if (desktop.matches) {
          const stickyTop = parseFloat(getComputedStyle(promisesSticky).top) || 88;
          const maxScroll = Math.max(1, trackRect.height - promisesSticky.offsetHeight);
          const p = clamp((stickyTop - trackRect.top) / maxScroll);

          const gapPx = parseFloat(getComputedStyle(promisesGrid).columnGap) || 36;
          const stepX = (promisesGrid.clientWidth + gapPx) / 3;
          const peekX = 16;
          const peekY = 7;

          // Stage 1 deals Card 2 (+ Card 3 riding behind it) from Col 0 -> Col 1
          const p1 = smooth((p - 0.02) / 0.44);
          const rem1 = 1 - p1;
          // Stage 2 deals Card 3 from Col 1 -> Col 2
          const p2 = smooth((p - 0.48) / 0.44);
          const rem2 = 1 - p2;

          // Card 0: anchored at left, top of deck
          const c0 = promiseCards[0];
          const line0 = clamp(0.35 + (p / 0.18) * 0.65);
          c0.style.transform = "translate3d(0, 0, 0)";
          c0.style.opacity = "1";
          c0.style.setProperty("--line-p", line0.toFixed(3));

          // Card 1: tucked behind Card 0 on left, slides out to middle
          const c1 = promiseCards[1];
          const tx1 = (-stepX + peekX) * rem1;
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

          // Card 2: tucked 2nd-deep on left, rides behind Card 1 to middle, then deals to right
          const c2 = promiseCards[2];
          const tx2 = (-stepX + peekX) * rem1 + (-stepX + peekX) * rem2;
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

          // Master horizontal progress rail & milestone pips
          const railP = clamp(0.08 + 0.92 * smooth(p / 0.92));
          if (promisesFill) promisesFill.style.transform = `scaleX(${railP.toFixed(4)})`;
          if (promisesSpark) promisesSpark.style.left = `${(railP * 100).toFixed(2)}%`;
          if (promisePips[0]) promisePips[0].setAttribute("data-active", "true");
          if (promisePips[1]) promisePips[1].setAttribute("data-active", p1 > 0.45 ? "true" : "false");
          if (promisePips[2]) promisePips[2].setAttribute("data-active", p2 > 0.45 ? "true" : "false");
        } else {
          // Mobile/tablet (<=860px 1-column): scroll-scrubbed left-to-right glide per card
          const p = clamp((vh * 0.88 - trackRect.top) / Math.max(1, trackRect.height * 0.78));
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

    const schedule = () => {
      if (!raf && !document.hidden) raf = requestAnimationFrame(update);
    };

    // Interactive 3D hover tilt on each discipline card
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

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    desktop.addEventListener("change", schedule);
    mobileGrid.addEventListener("change", schedule);
    update();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
      desktop.removeEventListener("change", schedule);
      mobileGrid.removeEventListener("change", schedule);
      cleanups.forEach((fn) => fn());
      resetStackCards();
      resetDisciplineCards();
      resetPromises();
    };
  }, []);

  return null;
}
