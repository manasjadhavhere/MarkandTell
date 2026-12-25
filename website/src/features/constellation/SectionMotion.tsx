"use client";

import { useEffect } from "react";
import { REDUCED_QUERY } from "./motionState";

const DESKTOP_STACK_QUERY = "(min-width:861px)";
const MOBILE_GRID_QUERY = "(max-width:960px)";
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const smooth = (x: number) => {
  const t = clamp(x);
  return t * t * (3 - 2 * t);
};

type CardBox = {
  docTop: number;
  height: number;
  centerY: number;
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
  maxPan: number;
  isSticky: boolean;
};

/**
 * Homepage scroll & 3D section choreography with frame-rate-independent
 * exponential scroll damping (120fps fluid inertia) and tailored pipelines
 * for both desktop (pinned 3D stacks) and mobile/tablet (distinct per-section
 * 3D unfolds, parallax layers, sticky progress HUD, and touch spotlight):
 * 1. Capabilities: Desktop sticky stack OR mobile/tablet 3D depth unfold + art parallax.
 * 2. 8 Disciplines: Desktop pinned Z-tunnel assembly OR mobile/tablet Z-tunnel assembly.
 * 3. Three Promises: Unified pinned horizontal stacked left-to-right deal across desktop, tablet, and mobile.
 */
export function SectionMotion() {
  useEffect(() => {
    const reduced = matchMedia(REDUCED_QUERY);
    const desktop = matchMedia(DESKTOP_STACK_QUERY);
    const mobileGrid = matchMedia(MOBILE_GRID_QUERY);
    const finePointer = matchMedia("(hover: hover) and (pointer: fine)");

    const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-stack-card]"));
    const stackList = document.querySelector<HTMLElement>(".cn-stack-list");
    const disciplineGrid = document.querySelector<HTMLElement>("[data-discipline-grid]");
    const disciplinesTrack = document.querySelector<HTMLElement>("[data-disciplines-track]");
    const disciplinesSticky = document.querySelector<HTMLElement>("[data-disciplines-sticky]");
    const disciplineCards = Array.from(
      document.querySelectorAll<HTMLElement>("[data-discipline-card]"),
    );
    const flipCards = Array.from(document.querySelectorAll<HTMLElement>("[data-flip-card]"));
    const ringDots = Array.from(document.querySelectorAll<HTMLElement>("[data-ring-dot]"));
    const ringCounter = document.querySelector<HTMLElement>("[data-ring-counter]");
    const cardTitles = disciplineCards.map(
      (el) => el.querySelector("h3")?.textContent?.trim() || "",
    );

    const promisesTrack = document.querySelector<HTMLElement>("[data-promises-track]");
    const promisesSticky = document.querySelector<HTMLElement>("[data-promises-sticky]");
    const promisesGrid = document.querySelector<HTMLElement>("[data-promises-grid]");
    const promiseCards = Array.from(document.querySelectorAll<HTMLElement>("[data-promise-card]"));
    const promisesFill = document.querySelector<HTMLElement>("[data-promises-fill]");
    const promisesSpark = document.querySelector<HTMLElement>("[data-promises-spark]");
    const promisePips = Array.from(document.querySelectorAll<HTMLElement>("[data-promise-pip]"));

    let raf = 0;
    let lastNow = 0;
    let lastInputAt = 0;
    let smoothY = window.scrollY || 0;
    let vh = window.innerHeight || 900;
    let ringCardW = 246;
    let stackBoxes: CardBox[] = [];
    let stackStickyTop = 96;
    let discMetrics: TrackMetrics | null = null;
    let promMetrics: TrackMetrics | null = null;
    let lastActiveRingIdx = -1;

    function resetStackCards() {
      for (const card of cards) {
        card.style.transform = "";
        card.style.filter = "";
        card.style.opacity = "";
        card.style.removeProperty("--card-art-y");
        card.style.removeProperty("--card-cta-x");
        card.style.removeProperty("--card-focus");
      }
    }

    function resetDisciplineCards() {
      for (const item of disciplineCards) {
        item.style.transform = "";
        item.style.opacity = "";
        item.style.filter = "";
        item.style.zIndex = "";
        item.style.visibility = "";
        item.style.pointerEvents = "";
        item.style.removeProperty("--center-glow");
      }
      for (const fc of flipCards) {
        fc.classList.remove("is-flipped");
        fc.removeAttribute("data-flip-ready");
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

      const isStickyStack = desktop.matches && cards.length > 0 && stackList;
      if (cards.length > 0) {
        stackStickyTop = parseFloat(getComputedStyle(cards[0]).top) || 96;
        if (isStickyStack && stackList) {
          const rowGap = parseFloat(getComputedStyle(stackList).rowGap) || 40;
          let curTop = stackList.getBoundingClientRect().top + scrollNow;
          stackBoxes = cards.map((card) => {
            const h = card.offsetHeight || 420;
            const box = { docTop: curTop, height: h, centerY: curTop + h * 0.5 };
            curTop += h + rowGap;
            return box;
          });
        } else {
          // On non-desktop, cards have varied unpinned heights; measure true flow boxes cleanly.
          stackBoxes = cards.map((card) => {
            const savedTransform = card.style.transform;
            card.style.transform = "none";
            const rect = card.getBoundingClientRect();
            card.style.transform = savedTransform;
            const docTop = rect.top + scrollNow;
            return { docTop, height: rect.height, centerY: docTop + rect.height * 0.5 };
          });
        }
      }

      if (disciplinesTrack && disciplinesSticky && disciplineGrid) {
        const trackRect = disciplinesTrack.getBoundingClientRect();
        const gRect = disciplineGrid.getBoundingClientRect();
        const stickyCS = getComputedStyle(disciplinesSticky);
        ringCardW = disciplineCards.find((c) => c.offsetWidth > 0)?.offsetWidth || 246;
        discMetrics = {
          trackTop: trackRect.top + scrollNow,
          trackHeight: disciplinesTrack.offsetHeight,
          stickyHeight: disciplinesSticky.offsetHeight,
          stickyTop: parseFloat(stickyCS.top) || 0,
          maxScroll: Math.max(1, disciplinesTrack.offsetHeight - disciplinesSticky.offsetHeight),
          gap: 0,
          gridWidth: gRect.width || window.innerWidth,
          stepX: 0,
          maxPan: 0,
          isSticky: stickyCS.position === "sticky",
        };
        if (discMetrics.isSticky) {
          for (let i = 2; i < disciplineCards.length; i++) {
            disciplineCards[i].style.opacity = "0";
            disciplineCards[i].style.visibility = "hidden";
            disciplineCards[i].style.pointerEvents = "none";
            disciplineCards[i].style.willChange = "auto";
          }
        }
      }

      if (promisesTrack && promisesSticky && promisesGrid && promiseCards.length > 0) {
        const trackRect = promisesTrack.getBoundingClientRect();
        const stickyCS = getComputedStyle(promisesSticky);
        const gap = parseFloat(getComputedStyle(promisesGrid).columnGap) || 14;
        const gridW = promisesGrid.clientWidth || window.innerWidth;
        const cardW = promiseCards[0].offsetWidth || (gridW - gap * 2) / 3;
        const stride = cardW + gap;
        const totalStripW = (promiseCards.length - 1) * stride + cardW;
        promMetrics = {
          trackTop: trackRect.top + scrollNow,
          trackHeight: promisesTrack.offsetHeight,
          stickyHeight: promisesSticky.offsetHeight,
          stickyTop: parseFloat(stickyCS.top) || 64,
          maxScroll: Math.max(1, promisesTrack.offsetHeight - promisesSticky.offsetHeight),
          gap,
          gridWidth: gridW,
          stepX: stride,
          maxPan: Math.max(0, totalStripW - gridW),
          isSticky: stickyCS.position === "sticky",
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

      // Read live track viewport rects BEFORE any DOM writes (zero forced reflow, 100% immune to dynamic hero/svh height shifts!)
      const actualScrollY = window.scrollY || 0;
      const scrollLag = actualScrollY - sy;
      const liveDiscRect = disciplinesTrack ? disciplinesTrack.getBoundingClientRect() : null;
      const liveDiscStickyH = disciplinesSticky ? disciplinesSticky.getBoundingClientRect().height : 0;
      const livePromRect = promisesTrack ? promisesTrack.getBoundingClientRect() : null;

      // 1. Capabilities cards: Desktop sticky 3D stack OR non-desktop 3D depth unfold + art parallax
      if (cards.length < 2 || stackBoxes.length < cards.length) {
        resetStackCards();
      } else if (desktop.matches) {
        for (let i = 0; i < cards.length; i++) {
          const card = cards[i];
          if (i === cards.length - 1) {
            const cardVisualTop = Math.min(stackStickyTop, stackBoxes[i].docTop - sy);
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

          const nextCurrentTop = Math.max(stackStickyTop, stackBoxes[i + 1].docTop - sy);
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
        }
      } else {
        // Non-desktop signature animation: 3D depth unfold with alternating oblique entry & internal parallax
        for (let i = 0; i < cards.length; i++) {
          const card = cards[i];
          const box = stackBoxes[i];
          const topView = box.docTop - sy;
          const bottomView = topView + box.height;
          const centerView = box.centerY - sy;

          const enter = smooth((vh * 1.03 - topView) / (vh * 0.56));
          const exit = smooth((vh * 0.14 - bottomView) / (vh * 0.5));
          const rem = 1 - enter;
          const dir = i % 2 === 0 ? -1 : 1;

          const tx = dir * rem * 30;
          const ty = rem * 36 - exit * 16;
          const tz = -(rem * 110 + exit * 58);
          const rx = rem * 11 - exit * 5;
          const ry = -dir * rem * 7.5;
          const sc = 1 - rem * 0.085 - exit * 0.045;
          const op = clamp(0.32 + enter * 0.68 - exit * 0.24);

          card.style.transform =
            rem <= 0.002 && exit <= 0.002
              ? "translate3d(0, 0, 0)"
              : `perspective(1050px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
          card.style.opacity = op.toFixed(3);

          const drift = clamp((vh * 0.96 - centerView) / Math.max(1, vh * 0.88)) - 0.5;
          const focus = smooth(1 - Math.abs(centerView - vh * 0.52) / (vh * 0.58));
          card.style.setProperty("--card-art-y", `${(drift * -16).toFixed(1)}px`);
          card.style.setProperty("--card-cta-x", `${(dir * drift * 12).toFixed(1)}px`);
          card.style.setProperty("--card-focus", focus.toFixed(3));
        }
      }

      // 2. Pinned 3D circular right-to-left cylindrical carousel for the 8 collector flip cards
      if (discMetrics && liveDiscRect && disciplineCards.length > 0 && discMetrics.isSticky) {
        const vwNow = window.innerWidth || discMetrics.gridWidth;
        const sw = discMetrics.gridWidth || vwNow;
        const isNonDesktop = !finePointer.matches || vwNow <= 1024;
        const isPhone = vwNow <= 640;
        const trackH = liveDiscRect.height || discMetrics.trackHeight;
        const stickyH = liveDiscStickyH || discMetrics.stickyHeight;
        const maxScroll = Math.max(1, trackH - stickyH);
        // On non-desktop, read liveDiscRect.top directly so fast flicks across the 4000px Hero above NEVER build lag debt or hang!
        const trackTopView = isNonDesktop ? liveDiscRect.top : liveDiscRect.top + scrollLag;

        if (trackTopView <= vh * 1.45 && trackTopView + trackH >= -vh * 0.45) {
          const count = disciplineCards.length;
          const pPinned = clamp((discMetrics.stickyTop - trackTopView) / maxScroll);

          let activeFloat: number;
          if (isNonDesktop) {
            // Direct 1:1 sub-pixel mapping from liveDiscRect.top — zero lag debt, zero entry/exit hang!
            activeFloat = pPinned * (count - 1);
          } else {
            const preEnter = clamp((discMetrics.stickyTop + vh * 0.45 - trackTopView) / Math.max(1, vh * 0.45));
            if (trackTopView > discMetrics.stickyTop) {
              activeFloat = -1.75 + 0.6 * smooth(preEnter);
            } else if (pPinned < 0.12) {
              activeFloat = -1.15 + 1.15 * smooth(pPinned / 0.12);
            } else if (pPinned < 0.16) {
              activeFloat = 0;
            } else if (pPinned < 0.94) {
              activeFloat = ((pPinned - 0.16) / 0.78) * (count - 1);
            } else {
              activeFloat = count - 1;
            }
          }

          const cullDist = isPhone ? 1.65 : isNonDesktop ? 2.05 : 2.35;
          const stepDeg = 21;
          const radiusX = Math.min(690, sw * 0.49);
          const spreadX = Math.min(130, sw * 0.092);
          const depthZ = 380;
          const wingSetbackZ = 22;
          const flatStep = ringCardW + (isPhone ? 14 : 20);

          for (let i = 0; i < count; i++) {
            const item = disciplineCards[i];
            const slot = i - activeFloat;
            const absSlot = Math.abs(slot);

            if (absSlot > cullDist) {
              if (item.style.visibility !== "hidden") {
                item.style.opacity = "0";
                item.style.visibility = "hidden";
                item.style.pointerEvents = "none";
                item.style.willChange = "auto";
              }
              if (flipCards[i]?.classList.contains("is-flipped") || flipCards[i]?.hasAttribute("data-flip-ready")) {
                flipCards[i].classList.remove("is-flipped");
                flipCards[i].removeAttribute("data-flip-ready");
              }
              continue;
            }

            if (item.style.visibility !== "visible") {
              item.style.visibility = "visible";
              item.style.willChange = "transform, opacity";
            }

            if (isNonDesktop) {
              // Non-overlapping pure 2D GPU strip on phones & tablets (zero iOS WebKit 3D tile ghosting!)
              const tx = slot * flatStep;
              const sc = 1 - Math.min(0.11, absSlot * 0.075);
              const op = absSlot <= 1 ? 1 - absSlot * 0.2 : clamp((cullDist - absSlot) / Math.max(0.4, cullDist - 1)) * 0.8;
              item.style.transform =
                absSlot <= 0.004
                  ? "translate3d(0, 0, 0) scale(1)"
                  : `translate3d(${tx.toFixed(1)}px, 0px, 0px) scale(${sc.toFixed(3)})`;
              item.style.opacity = op.toFixed(3);
              const nextZ = String(Math.round(50 - absSlot * 10));
              if (item.style.zIndex !== nextZ) item.style.zIndex = nextZ;
              const nextPtr = op > 0.2 ? "auto" : "none";
              if (item.style.pointerEvents !== nextPtr) item.style.pointerEvents = nextPtr;
            } else {
              const angleDeg = Math.max(-52, Math.min(52, slot * stepDeg));
              const rad = (angleDeg * Math.PI) / 180;
              const tx = Math.sin(rad) * radiusX + slot * spreadX;
              const tz = (Math.cos(rad) - 1) * depthZ - Math.min(1, absSlot) * wingSetbackZ;
              const ry = Math.max(-32, Math.min(32, slot * (stepDeg * 0.72)));
              const sc = 1 - Math.min(0.12, absSlot * 0.038);
              const op =
                absSlot < 1.3
                  ? 1 - absSlot * 0.1
                  : clamp((2.35 - absSlot) / 1.05) * 0.86;

              item.style.transform =
                absSlot <= 0.004
                  ? "translate3d(0, 0, 0)"
                  : `translate3d(${tx.toFixed(1)}px, 0px, ${tz.toFixed(1)}px) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
              item.style.opacity = op.toFixed(3);

              const nextZ = String(Math.round(50 - absSlot * 10));
              if (item.style.zIndex !== nextZ) item.style.zIndex = nextZ;
              const nextPtr = op > 0.18 ? "auto" : "none";
              if (item.style.pointerEvents !== nextPtr) item.style.pointerEvents = nextPtr;
            }

            if (absSlot > 1.55 && (flipCards[i]?.classList.contains("is-flipped") || flipCards[i]?.hasAttribute("data-flip-ready"))) {
              flipCards[i].classList.remove("is-flipped");
              flipCards[i].removeAttribute("data-flip-ready");
            }
          }

          const activeIdx = Math.max(0, Math.min(count - 1, Math.round(activeFloat)));
          if (activeIdx !== lastActiveRingIdx) {
            lastActiveRingIdx = activeIdx;
            for (let d = 0; d < count; d++) {
              disciplineCards[d].setAttribute("data-center", d === activeIdx ? "true" : "false");
            }
            for (let d = 0; d < ringDots.length; d++) {
              ringDots[d].setAttribute("data-active", d === activeIdx ? "true" : "false");
            }
            if (ringCounter) {
              ringCounter.textContent = `0${activeIdx + 1} / 0${count} · ${cardTitles[activeIdx]}`;
            }
          }
        }
      } else if (disciplineCards.length > 0) {
        resetDisciplineCards();
      }

      // 3. Scroll-driven stacked left-to-right progress deal for Three Promises across all viewports
      if (promMetrics && livePromRect && promiseCards.length === 3) {
        const trackTopView = livePromRect.top + scrollLag;
        const trackH = livePromRect.height || promMetrics.trackHeight;
        if (trackTopView > vh * 1.45 || trackTopView + trackH < -vh * 0.45) {
          return;
        }

        if (promMetrics.isSticky) {
          const maxScroll = Math.max(1, trackH - promMetrics.stickyHeight);
          const p = clamp((promMetrics.stickyTop - trackTopView) / maxScroll);
          const isMobileStrip = promMetrics.maxPan > 1;
          const peekX = isMobileStrip ? 22 : 16;
          const peekY = 7;

          const p1 = smooth((p - 0.02) / 0.44);
          const rem1 = 1 - p1;
          const p2 = smooth((p - 0.48) / 0.44);
          const rem2 = 1 - p2;
          const panX = -(0.5 * p1 + 0.5 * p2) * promMetrics.maxPan;

          const c0 = promiseCards[0];
          const line0 = clamp(0.35 + (p / 0.18) * 0.65);
          c0.style.transform =
            Math.abs(panX) <= 0.1
              ? "translate3d(0, 0, 0)"
              : `translate3d(${panX.toFixed(1)}px, 0, 0)`;
          c0.style.opacity = "1";
          c0.style.setProperty("--line-p", line0.toFixed(3));

          const c1 = promiseCards[1];
          const tx1 = (-promMetrics.stepX + peekX) * rem1 + panX;
          const ty1 = peekY * rem1;
          const sc1 = 1 - 0.045 * rem1;
          const rot1 = desktop.matches ? 1.15 * rem1 : 0;
          const op1 = 1 - 0.22 * rem1;
          c1.style.transform =
            rem1 <= 0.001 && Math.abs(panX) <= 0.1
              ? "translate3d(0, 0, 0)"
              : rot1 === 0
                ? `translate3d(${tx1.toFixed(1)}px, ${ty1.toFixed(1)}px, 0) scale(${sc1.toFixed(3)})`
                : `translate3d(${tx1.toFixed(1)}px, ${ty1.toFixed(1)}px, 0) scale(${sc1.toFixed(3)}) rotate(${rot1.toFixed(2)}deg)`;
          c1.style.opacity = op1.toFixed(3);
          c1.style.setProperty("--line-p", p1.toFixed(3));

          const c2 = promiseCards[2];
          const tx2 = (-promMetrics.stepX + peekX) * (rem1 + rem2) + panX;
          const ty2 = peekY * (rem1 + rem2);
          const sc2 = 1 - 0.045 * (rem1 + rem2);
          const rot2 = desktop.matches ? 1.15 * (rem1 + rem2) : 0;
          const op2 = 1 - 0.24 * rem1 - 0.22 * rem2;
          c2.style.transform =
            rem1 + rem2 <= 0.001 && Math.abs(panX) <= 0.1
              ? "translate3d(0, 0, 0)"
              : rot2 === 0
                ? `translate3d(${tx2.toFixed(1)}px, ${ty2.toFixed(1)}px, 0) scale(${sc2.toFixed(3)})`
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
          resetPromises();
        }
      }
    }

    function step(now: number) {
      raf = 0;
      if (document.hidden) return;
      const targetY = window.scrollY || 0;
      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
      lastNow = now;

      let diff = targetY - smoothY;
      // Cap maximum scroll-lag debt so fast momentum flicks across tall sections never delay downstream sticky stages
      const maxLag = !finePointer.matches || (window.innerWidth || 1200) <= 1024 ? 110 : 320;
      if (Math.abs(diff) > maxLag) {
        smoothY = targetY - Math.sign(diff) * maxLag;
        diff = targetY - smoothY;
      }

      const rate = !finePointer.matches || (window.innerWidth || 1200) <= 1024 ? 30 : 11;
      const stillGesturing = now - lastInputAt < 180;

      if (reduced.matches || (Math.abs(diff) < 0.08 && !stillGesturing)) {
        smoothY = targetY;
        applyFrame(smoothY);
      } else {
        const k = 1 - Math.exp(-rate * dt);
        smoothY += diff * k;
        applyFrame(smoothY);
        raf = requestAnimationFrame(step);
      }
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

    const cleanups: (() => void)[] = [];
    for (const fc of flipCards) {
      const onClick = (e: MouseEvent) => {
        // Let direct clicks on the back-face CTA link navigate normally
        if ((e.target as HTMLElement | null)?.closest("a")) return;
        const willFlip = !fc.classList.contains("is-flipped");
        for (const other of flipCards) {
          if (other !== fc) {
            other.classList.remove("is-flipped");
          }
        }
        fc.setAttribute("data-flip-ready", "true");
        // Ensure back-face layout commits before starting 180deg rotation
        void fc.offsetWidth;
        fc.classList.toggle("is-flipped", willFlip);
      };
      fc.addEventListener("click", onClick);
      cleanups.push(() => fc.removeEventListener("click", onClick));
    }

    measure();
    applyFrame(smoothY);

    // Warm remaining lazy card images after initial paint so scrolling into Services has zero decode spike
    const warmTimer = window.setTimeout(() => {
      for (let i = 2; i < disciplineCards.length; i++) {
        const img = disciplineCards[i]?.querySelector<HTMLImageElement>("img[loading='lazy']");
        if (img) img.loading = "eager";
      }
      for (let i = 1; i < promiseCards.length; i++) {
        const img = promiseCards[i]?.querySelector<HTMLImageElement>("img[loading='lazy']");
        if (img) img.loading = "eager";
      }
    }, 900);

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("touchmove", schedule, { passive: true });
    window.addEventListener("resize", onResize);
    reduced.addEventListener("change", onResize);
    desktop.addEventListener("change", onResize);
    mobileGrid.addEventListener("change", onResize);

    return () => {
      window.clearTimeout(warmTimer);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("touchmove", schedule);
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
