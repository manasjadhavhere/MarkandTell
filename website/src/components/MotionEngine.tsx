"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const ROOT_CLASS = "mt-anim";

const clamp = (v: number) => Math.max(0, Math.min(1, v));

/**
 * Global progressive-enhancement motion engine for scroll reveals, scroll-scrubbed
 * quote line illumination (`data-line-group`), parallax (`data-scroll`), and
 * cursor spotlights (`data-spotlight`).
 */
export function MotionEngine() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia(REDUCED_QUERY);
    const finePointer = window.matchMedia(FINE_POINTER_QUERY);

    let observer: IntersectionObserver | null = null;
    let raf = 0;
    let lastNow = 0;
    let smoothY = window.scrollY || 0;
    let scrollTargets: { el: HTMLElement; docTop: number; height: number }[] = [];
    let lineGroups: { docTop: number; height: number; lines: HTMLElement[] }[] = [];
    const activeSpotlights = new Set<HTMLElement>();

    function showAll(elements: HTMLElement[]) {
      for (const el of elements) {
        el.setAttribute("data-shown", "true");
      }
    }

    function measureScrollTargets() {
      const sy = window.scrollY || 0;
      scrollTargets = Array.from(document.querySelectorAll<HTMLElement>("[data-scroll]")).map((el) => {
        const rect = el.getBoundingClientRect();
        return { el, docTop: rect.top + sy, height: rect.height };
      });
      lineGroups = Array.from(document.querySelectorAll<HTMLElement>("[data-line-group]")).map((group) => {
        const rect = group.getBoundingClientRect();
        return {
          docTop: rect.top + sy,
          height: rect.height,
          lines: Array.from(group.querySelectorAll<HTMLElement>("[data-line-reveal]")),
        };
      });
    }

    function applyScrollTargets(sy: number) {
      if (reduced.matches || document.hidden) return;
      const vh = window.innerHeight || 1;
      for (const item of scrollTargets) {
        const top = item.docTop - sy;
        const total = vh + item.height;
        const raw = total > 0 ? (vh - top) / total : 0;
        item.el.style.setProperty("--p", clamp(raw).toFixed(4));
      }

      // Smooth damped line-by-line scrubbed illumination
      const startY = vh * 0.84;
      const endY = vh * 0.34;
      for (const { docTop, height, lines } of lineGroups) {
        const top = docTop - sy;
        const overall = clamp((startY - top) / Math.max(1, startY - endY + height * 0.35));
        const count = lines.length || 1;
        lines.forEach((line, idx) => {
          const segStart = (idx / count) * 0.65;
          const segLen = 0.35;
          const lp = clamp((overall - segStart) / segLen);
          line.style.setProperty("--lp", lp.toFixed(4));
        });
      }
    }

    function stepScroll(now: number) {
      raf = 0;
      if (reduced.matches || document.hidden) return;
      const targetY = window.scrollY || 0;
      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
      lastNow = now;
      const diff = targetY - smoothY;
      if (Math.abs(diff) < 0.35) {
        smoothY = targetY;
      } else {
        const k = 1 - Math.exp(-15 * dt);
        smoothY += diff * k;
        raf = requestAnimationFrame(stepScroll);
      }
      applyScrollTargets(smoothY);
    }

    function scheduleScroll() {
      if (!raf && !reduced.matches && !document.hidden) {
        lastNow = performance.now();
        raf = requestAnimationFrame(stepScroll);
      }
    }

    function onPointerMove(event: PointerEvent) {
      if (reduced.matches || !finePointer.matches) return;
      const target = (event.target as HTMLElement | null)?.closest<HTMLElement>("[data-spotlight]");
      if (!target) return;
      const rect = target.getBoundingClientRect();
      target.style.setProperty("--mx", `${(event.clientX - rect.left).toFixed(1)}px`);
      target.style.setProperty("--my", `${(event.clientY - rect.top).toFixed(1)}px`);
      activeSpotlights.add(target);
    }

    function setup() {
      observer?.disconnect();
      cancelAnimationFrame(raf);
      raf = 0;

      const animElements = Array.from(document.querySelectorAll<HTMLElement>("[data-anim]"));
      const staggerContainers = Array.from(document.querySelectorAll<HTMLElement>("[data-stagger]"));
      measureScrollTargets();

      for (const container of staggerContainers) {
        const step = Number(container.dataset.stagger || "70");
        const children = Array.from(
          container.querySelectorAll<HTMLElement>(":scope > [data-anim], :scope > li[data-anim], :scope > div[data-anim]"),
        );
        children.forEach((child, index) => {
          if (!child.style.getPropertyValue("--anim-delay")) {
            child.style.setProperty("--anim-delay", `${Math.min(index * step, 720)}ms`);
          }
        });
      }

      for (const el of animElements) {
        if (el.dataset.delay) {
          el.style.setProperty("--anim-delay", `${el.dataset.delay}ms`);
        }
      }

      if (reduced.matches) {
        root.classList.remove(ROOT_CLASS);
        showAll(animElements);
        for (const item of scrollTargets) item.el.style.removeProperty("--p");
        for (const { lines } of lineGroups) {
          for (const line of lines) line.style.removeProperty("--lp");
        }
        return;
      }

      const vh = window.innerHeight || 900;
      for (const el of animElements) {
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.92) {
          el.setAttribute("data-shown", "true");
        } else {
          el.removeAttribute("data-shown");
        }
      }

      root.classList.add(ROOT_CLASS);

      if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver(
          (entries) => {
            for (const entry of entries) {
              if (entry.isIntersecting) {
                (entry.target as HTMLElement).setAttribute("data-shown", "true");
                observer?.unobserve(entry.target);
              }
            }
          },
          { threshold: 0.06, rootMargin: "0px 0px -4% 0px" },
        );

        for (const el of animElements) {
          if (el.getAttribute("data-shown") !== "true") {
            observer.observe(el);
          }
        }
      } else {
        showAll(animElements);
      }

      smoothY = window.scrollY || 0;
      applyScrollTargets(smoothY);
    }

    setup();

    window.addEventListener("scroll", scheduleScroll, { passive: true });
    window.addEventListener("resize", setup);
    reduced.addEventListener("change", setup);
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", scheduleScroll);

    return () => {
      observer?.disconnect();
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", scheduleScroll);
      window.removeEventListener("resize", setup);
      reduced.removeEventListener("change", setup);
      document.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", scheduleScroll);
      root.classList.remove(ROOT_CLASS);
      for (const el of activeSpotlights) {
        el.style.removeProperty("--mx");
        el.style.removeProperty("--my");
      }
      activeSpotlights.clear();
    };
  }, [pathname]);

  return null;
}
