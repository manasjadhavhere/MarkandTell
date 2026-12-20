"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useId, useRef, useState } from "react";
import { allNav, primaryNav, site } from "@/content/site";
import styles from "./SiteHeader.module.css";

function isCurrent(pathname: string, href: string) {
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);
}

export function SiteHeader() {
  const pathname = usePathname();
  // The menu is "open" only for the page it was opened on, so navigating
  // closes it without an effect.
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === pathname;
  const menuId = useId();
  const headerRef = useRef<HTMLElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpenAt(null);
        buttonRef.current?.focus();
        return;
      }
      if (event.key !== "Tab" || !panelRef.current || !buttonRef.current) return;
      // Keep Tab inside the menu button + panel while it is open.
      const focusable = [
        buttonRef.current,
        ...panelRef.current.querySelectorAll<HTMLElement>("a[href]"),
      ];
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const onPointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setOpenAt(null);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, [open]);

  return (
    <header id="site-header" ref={headerRef} className={styles.header}>
      <Link
        href="/"
        className={styles.brand}
        aria-label={`${site.name} home`}
        onClick={(e) => {
          setOpenAt(null);
          if (pathname === "/") {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "smooth" });
          }
        }}
      >
        <Image
          src="/brand/logo-lockup-transparent.png"
          width={850}
          height={128}
          alt={`${site.name}. ${site.tagline}`}
          priority
        />
      </Link>

      <nav className={styles.nav} aria-label="Primary navigation">
        {primaryNav.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
          >
            {item.label}
          </Link>
        ))}
      </nav>

      <div className={styles.actions}>
        <Link className={`btn ${styles.cta}`} href="/contact">
          Start a project <span className="btn-dot" aria-hidden="true" />
        </Link>
        <button
          ref={buttonRef}
          type="button"
          className={styles.menuButton}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={() => setOpenAt(open ? null : pathname)}
        >
          <span className="visually-hidden">{open ? "Close menu" : "Open menu"}</span>
          <span className={styles.burger} aria-hidden="true" data-open={open} />
        </button>
      </div>

      <div id={menuId} ref={panelRef} className={styles.panel} hidden={!open}>
        <nav aria-label="Mobile navigation">
          {allNav.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isCurrent(pathname, item.href) ? "page" : undefined}
              onClick={() => setOpenAt(null)}
            >
              {item.label}
            </Link>
          ))}
        </nav>
        <Link className="btn" href="/contact" onClick={() => setOpenAt(null)}>
          Start a project <span className="btn-dot" aria-hidden="true" />
        </Link>
      </div>
    </header>
  );
}
