"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const REDUCED_QUERY = "(prefers-reduced-motion: reduce)";
const FINE_POINTER_QUERY = "(hover: hover) and (pointer: fine)";
const COMPACT_VIEWPORT_QUERY = "(max-width: 960px)";
const DESKTOP_LAYOUT_QUERY = "(min-width: 861px)";
const ROOT_CLASS = "mt-anim";

const clamp = (v: number) => Math.max(0, Math.min(1, v));
const smooth = (v: number) => {
  const t = clamp(v);
  return t * t * (3 - 2 * t);
};

type BoxMetric = {
  el: HTMLElement;
  docTop: number;
  height: number;
  dir: number;
  allowTilt: boolean;
  tiltRx: number;
  tiltRy: number;
  settled: boolean;
};

/**
 * Global progressive-enhancement motion engine for:
 * - 3D scroll arrivals (`[data-anim]`) with batch-instant mobile stagger
 * - Continuous 120fps scroll-scrubbed 3D depth & magnetic pointer-tilt across
 *   cards/containers on every inner page (`[data-scroll-3d]`) + footer card
 * - Scroll-scrubbed quote line illumination (`data-line-group`)
 * - Parallax (`data-scroll`), desktop cursor spotlights & touch focus glow
 */
export function MotionEngine() {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reduced = window.matchMedia(REDUCED_QUERY);
    const finePointer = window.matchMedia(FINE_POINTER_QUERY);
    const compactViewport = window.matchMedia(COMPACT_VIEWPORT_QUERY);
    const desktopLayout = window.matchMedia(DESKTOP_LAYOUT_QUERY);

    let observer: IntersectionObserver | null = null;
    let raf = 0;
    let lastNow = 0;
    let smoothY = window.scrollY || 0;
    let scrollTargets: { el: HTMLElement; docTop: number; height: number }[] = [];
    let lineGroups: { docTop: number; height: number; lines: HTMLElement[] }[] = [];
    let touchCards: { el: HTMLElement; docTop: number; height: number }[] = [];
    let unshownAnims = new Map<HTMLElement, number>();
    let cards3D: BoxMetric[] = [];
    const card3DByEl = new Map<HTMLElement, BoxMetric>();
    const tiltCleanups: (() => void)[] = [];
    const activeSpotlights = new Set<HTMLElement>();

    function showAll(elements: HTMLElement[]) {
      for (const el of elements) {
        el.setAttribute("data-shown", "true");
      }
    }

    function clearTouchCards() {
      for (const { el } of touchCards) {
        el.style.removeProperty("--touch-focus");
        el.style.removeProperty("--touch-tilt");
      }
    }

    function clearCards3D() {
      tiltCleanups.splice(0).forEach((fn) => fn());
      for (const m of cards3D) {
        m.el.style.transform = "";
        m.el.style.opacity = "";
        m.el.removeAttribute("data-scroll-3d");
        m.el.removeAttribute("data-settled");
      }
      cards3D = [];
      card3DByEl.clear();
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

      clearTouchCards();
      const cardSet = new Set<HTMLElement>();
      document
        .querySelectorAll<HTMLElement>("[data-spotlight], .cn-work-row, main article[data-anim], li[class*='accentCard']")
        .forEach((el) => {
          // 8-discipline cards are already choreographed by SectionMotion
          if (el.closest("[data-discipline-card]")) return;
          cardSet.add(el);
        });
      touchCards = Array.from(cardSet).map((el) => {
        const rect = el.getBoundingClientRect();
        return { el, docTop: rect.top + sy, height: rect.height };
      });

      clearCards3D();
      const useContinuous3D = !reduced.matches && !compactViewport.matches && finePointer.matches;
      if (useContinuous3D) {
        const set3D = new Set<HTMLElement>();
        document
          .querySelectorAll<HTMLElement>(
            "main .glow-shell, main article[class*='card'], main li[class*='accentCard'], main .cn-work-row, main .cn-studio__right, footer [class*='card']",
          )
          .forEach((el) => {
            // Skip sections already choreographed by SectionMotion on homepage
            if (el.closest("[data-discipline-card]") || el.hasAttribute("data-stack-card") || el.hasAttribute("data-promise-card")) {
              return;
            }
            // Prevent nested double-3D transforms (e.g. .glow-shell > .card)
            if (el.parentElement?.closest("[data-scroll-3d]") || el.closest(".glow-inner")) return;
            set3D.add(el);
          });

        let seqIdx = 0;
        set3D.forEach((el) => {
          const savedTf = el.style.transform;
          el.style.transform = "none";
          const rect = el.getBoundingClientRect();
          el.style.transform = savedTf;

          const hasForm = Boolean(el.querySelector("form"));
          const dir = el.dataset.anim === "left" ? -1 : el.dataset.anim === "right" ? 1 : seqIdx % 2 === 0 ? -1 : 1;
          seqIdx++;

          el.setAttribute("data-scroll-3d", "true");
          const metric: BoxMetric = {
            el,
            docTop: rect.top + sy,
            height: rect.height,
            dir,
            allowTilt: !hasForm && !el.closest("footer"),
            tiltRx: 0,
            tiltRy: 0,
            settled: true,
          };
          cards3D.push(metric);
          card3DByEl.set(el, metric);

          if (metric.allowTilt) {
            const onMove = (ev: PointerEvent) => {
              if (reduced.matches || !finePointer.matches || !metric.settled) return;
              const r = el.getBoundingClientRect();
              if (!r.width || !r.height) return;
              const nx = (ev.clientX - r.left) / r.width - 0.5;
              const ny = (ev.clientY - r.top) / r.height - 0.5;
              metric.tiltRy = nx * 9.5;
              metric.tiltRx = -ny * 7.5;
              el.style.transform = `perspective(1050px) translate3d(0, -5px, 14px) rotateX(${metric.tiltRx.toFixed(2)}deg) rotateY(${metric.tiltRy.toFixed(2)}deg)`;
            };
            const onLeave = () => {
              metric.tiltRx = 0;
              metric.tiltRy = 0;
              if (metric.settled) el.style.transform = "";
            };
            el.addEventListener("pointermove", onMove, { passive: true });
            el.addEventListener("pointerleave", onLeave);
            tiltCleanups.push(() => {
              el.removeEventListener("pointermove", onMove);
              el.removeEventListener("pointerleave", onLeave);
            });
          }
        });
      }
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

      // Smooth damped line-by-line scrubbed illumination (wider focal window on mobile)
      const isCompact = compactViewport.matches || !finePointer.matches;
      const startY = vh * (isCompact ? 0.88 : 0.84);
      const endY = vh * (isCompact ? 0.26 : 0.34);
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

      // Continuous 3D scroll emergence & departure across desktop page cards & containers
      for (const m of cards3D) {
        const topView = m.docTop - sy;
        const bottomView = topView + m.height;
        if (topView > vh * 1.22 || bottomView < -vh * 0.38) {
          continue;
        }
        const isFooter = Boolean(m.el.closest("footer"));

        // Enter progress: starts right as top edge enters viewport bottom, settles cleanly for reading
        const enter = smooth((vh * 1.03 - topView) / (vh * (isFooter ? 0.34 : 0.42)));
        const rem = 1 - enter;
        const exit = isFooter ? 0 : smooth((vh * 0.08 - bottomView) / (vh * 0.44));

        if (rem <= 0.002 && exit <= 0.002) {
          m.settled = true;
          m.el.setAttribute("data-settled", "true");
          if (m.tiltRx === 0 && m.tiltRy === 0) {
            m.el.style.transform = "";
          }
          m.el.style.opacity = "1";
          continue;
        }

        m.settled = false;
        m.el.removeAttribute("data-settled");
        m.tiltRx = 0;
        m.tiltRy = 0;

        const isRow = m.el.classList.contains("cn-work-row");
        const tx = m.dir * rem * (isRow ? 22 : isFooter ? 0 : 42);
        const ty = rem * (isFooter ? 28 : 42) - exit * 14;
        const tz = -(rem * (isRow ? 75 : 160) + exit * 85);
        const rx = rem * (isRow ? 8 : 13) - exit * 6.5;
        const ry = -m.dir * rem * (isRow || isFooter ? 0 : 10.5);
        const sc = 1 - rem * (isRow ? 0.04 : 0.08) - exit * 0.035;
        const op = clamp(0.14 + enter * 0.86 - exit * 0.28);

        m.el.style.transform = `perspective(1100px) translate3d(${tx.toFixed(1)}px, ${ty.toFixed(1)}px, ${tz.toFixed(1)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(3)})`;
        m.el.style.opacity = op.toFixed(3);
      }

      // Fast-scroll fallback using pre-measured docTop (zero getBoundingClientRect layout thrash in rAF)
      if (unshownAnims.size > 0) {
        for (const [el, docTop] of Array.from(unshownAnims.entries())) {
          if (docTop - sy < vh * 0.96) {
            el.setAttribute("data-shown", "true");
            observer?.unobserve(el);
            unshownAnims.delete(el);
          }
        }
      }

      // Active viewport focal highlight for touch / compact devices (culled to visible viewport)
      if (isCompact) {
        for (const { el, docTop, height } of touchCards) {
          const topView = docTop - sy;
          if (topView > vh * 1.25 || topView + height < -vh * 0.25) continue;
          const centerView = topView + height * 0.5;
          const dist = Math.abs(centerView - vh * 0.52) / Math.max(180, vh * 0.44);
          const focus = smooth(1 - dist);
          el.style.setProperty("--touch-focus", focus.toFixed(3));
        }
      } else {
        clearTouchCards();
      }
    }

    function stepScroll(now: number) {
      raf = 0;
      if (reduced.matches || document.hidden) return;
      const targetY = window.scrollY || 0;
      const dt = lastNow ? Math.min((now - lastNow) / 1000, 0.05) : 0.016;
      lastNow = now;
      const diff = targetY - smoothY;
      if (!finePointer.matches || compactViewport.matches || Math.abs(diff) < 0.08) {
        smoothY = targetY;
      } else {
        const k = 1 - Math.exp(-11.5 * dt);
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

      const isDesktopLayout = desktopLayout.matches;
      for (const el of animElements) {
        el.style.removeProperty("--anim-delay");
      }

      if (isDesktopLayout) {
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
      }

      for (const el of animElements) {
        if (el.dataset.delay) {
          el.style.setProperty("--anim-delay", `${el.dataset.delay}ms`);
        }
      }

      if (reduced.matches) {
        root.classList.remove(ROOT_CLASS);
        showAll(animElements);
        clearTouchCards();
        clearCards3D();
        for (const item of scrollTargets) item.el.style.removeProperty("--p");
        for (const { lines } of lineGroups) {
          for (const line of lines) line.style.removeProperty("--lp");
        }
        return;
      }

      const vh = window.innerHeight || 900;
      const syNow = window.scrollY || 0;
      unshownAnims = new Map<HTMLElement, number>();
      for (const el of animElements) {
        if (el.hasAttribute("data-scroll-3d")) {
          el.setAttribute("data-shown", "true");
          continue;
        }
        const rect = el.getBoundingClientRect();
        if (rect.top < vh * 0.94) {
          el.setAttribute("data-shown", "true");
        } else {
          el.removeAttribute("data-shown");
          unshownAnims.set(el, rect.top + syNow);
        }
      }

      root.classList.add(ROOT_CLASS);

      if ("IntersectionObserver" in window) {
        observer = new IntersectionObserver(
          (entries) => {
            let batchIndex = 0;
            for (const entry of entries) {
              if (entry.isIntersecting) {
                const target = entry.target as HTMLElement;
                // On 1-column mobile, stagger only within the visible batch so solo cards animate immediately.
                if (!isDesktopLayout && !target.dataset.delay) {
                  const parentStagger = target.parentElement?.dataset.stagger;
                  if (parentStagger) {
                    const step = Math.min(Number(parentStagger) || 55, 55);
                    target.style.setProperty("--anim-delay", `${Math.min(batchIndex * step, 220)}ms`);
                  }
                  batchIndex++;
                }
                target.setAttribute("data-shown", "true");
                unshownAnims.delete(target);
                observer?.unobserve(target);
              }
            }
          },
          { threshold: 0.05, rootMargin: "0px 0px -3% 0px" },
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
      setup();
    };

    setup();

    window.addEventListener("scroll", scheduleScroll, { passive: true });
    window.addEventListener("resize", onResize);
    reduced.addEventListener("change", setup);
    compactViewport.addEventListener("change", setup);
    desktopLayout.addEventListener("change", setup);
    document.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("visibilitychange", scheduleScroll);

    return () => {
      observer?.disconnect();
      cancelAnimationFrame(raf);
      clearTouchCards();
      clearCards3D();
      window.removeEventListener("scroll", scheduleScroll);
      window.removeEventListener("resize", onResize);
      reduced.removeEventListener("change", setup);
      compactViewport.removeEventListener("change", setup);
      desktopLayout.removeEventListener("change", setup);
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
