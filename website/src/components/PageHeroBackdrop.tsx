"use client";

import type { ReactNode } from "react";
import { useEffect, useRef, useState } from "react";
import styles from "./PageHero.module.css";

/**
 * Wraps the decorative PageHero SVG backdrop with an IntersectionObserver so its
 * infinite ambient animations pause automatically as soon as the user scrolls
 * down into subsequent page sections.
 */
export function PageHeroBackdrop({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) setInView(entry.isIntersecting);
      },
      { rootMargin: "120px 0px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={styles.backdrop}
      data-scroll="drift-y"
      data-inview={inView ? "true" : "false"}
      aria-hidden="true"
    >
      {children}
    </div>
  );
}
