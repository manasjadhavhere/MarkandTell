"use client";

import { useEffect } from "react";
import { REDUCED_QUERY } from "./motionState";

const DESKTOP_STACK_QUERY = "(min-width:861px)";
const clamp = (x: number) => Math.max(0, Math.min(1, x));

/**
 * Sticky depth-stacking effect for the 3 homepage capability cards (mirrors
 * adsorb.io's service cards: as card N+1 slides up over card N, card N scales
 * down and blurs cleanly into the background). Disabled on mobile & reduced motion.
 */
export function SectionMotion() {
  useEffect(() => {
    const reduced = matchMedia(REDUCED_QUERY);
    const desktop = matchMedia(DESKTOP_STACK_QUERY);
    const cards = Array.from(document.querySelectorAll<HTMLElement>("[data-stack-card]"));
    let raf = 0;

    function resetCards() {
      for (const card of cards) {
        card.style.transform = "";
        card.style.filter = "";
        card.style.opacity = "";
      }
    }

    function update() {
      raf = 0;
      if (reduced.matches || !desktop.matches || cards.length < 2) {
        resetCards();
        return;
      }

      const vh = window.innerHeight || 900;
      for (let i = 0; i < cards.length; i++) {
        const card = cards[i];
        const next = cards[i + 1];
        if (!next) {
          // Last card gently pitches back in 3D space as it exits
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

    const schedule = () => {
      if (!raf && !document.hidden) raf = requestAnimationFrame(update);
    };

    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    reduced.addEventListener("change", schedule);
    desktop.addEventListener("change", schedule);
    update();

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      reduced.removeEventListener("change", schedule);
      desktop.removeEventListener("change", schedule);
      resetCards();
    };
  }, []);

  return null;
}
