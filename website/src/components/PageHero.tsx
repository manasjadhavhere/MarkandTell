import type { ReactNode } from "react";
import { PageHeroBackdrop } from "./PageHeroBackdrop";
import styles from "./PageHero.module.css";

export type HeroVariant =
  | "constellation"
  | "orbit"
  | "compass"
  | "prism"
  | "signal"
  | "pulse";

type Props = {
  eyebrow: string;
  /** Plain lead-in of the headline. */
  title: string;
  /** Optional italic/spectrum closing line. */
  accent?: string;
  lede?: ReactNode;
  actions?: ReactNode;
  titleId?: string;
  variant?: HeroVariant;
};

function HeroBackdrop({ variant }: { variant: HeroVariant }) {
  return (
    <PageHeroBackdrop>
      {variant === "constellation" && (
        <svg viewBox="0 0 460 460" fill="none" className={styles.svg}>
          <g className={styles.spinSlow}>
            <circle cx="230" cy="230" r="204" stroke="#EB9191" strokeOpacity="0.34" strokeWidth="1.5" strokeDasharray="3 10" />
            <circle cx="230" cy="230" r="154" stroke="#5A5AE1" strokeOpacity="0.38" strokeWidth="1.5" strokeDasharray="2 8" />
            <path d="M230 36L398 326H62L230 36Z" stroke="#C8EC85" strokeOpacity="0.3" strokeWidth="1.2" />
            <circle cx="230" cy="36" r="5" fill="#EB9191" />
            <circle cx="398" cy="326" r="5" fill="#5A5AE1" />
            <circle cx="62" cy="326" r="5" fill="#C8EC85" />
          </g>
          <g className={styles.spinReverse}>
            <circle cx="230" cy="230" r="100" stroke="#E66464" strokeOpacity="0.34" strokeWidth="1.4" strokeDasharray="2 7" />
            <circle cx="230" cy="130" r="3.5" fill="#EB9191" />
            <circle cx="317" cy="280" r="3.5" fill="#C8EC85" />
            <circle cx="143" cy="280" r="3.5" fill="#5A5AE1" />
          </g>
        </svg>
      )}

      {variant === "orbit" && (
        <svg viewBox="0 0 460 460" fill="none" className={styles.svg}>
          <g className={styles.spinSlow}>
            <ellipse cx="230" cy="230" rx="206" ry="96" transform="rotate(-24 230 230)" stroke="#EB9191" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="3 8" />
            <ellipse cx="230" cy="230" rx="206" ry="96" transform="rotate(36 230 230)" stroke="#5A5AE1" strokeOpacity="0.4" strokeWidth="1.5" strokeDasharray="3 8" />
            <circle cx="414" cy="147" r="5" fill="#C8EC85" />
          </g>
          <g className={styles.spinReverse}>
            <circle cx="230" cy="230" r="144" stroke="#C8EC85" strokeOpacity="0.3" strokeWidth="1.4" strokeDasharray="2 9" />
            <circle cx="230" cy="230" r="58" stroke="#E66464" strokeOpacity="0.38" strokeWidth="1.5" />
            <circle cx="86" cy="230" r="4" fill="#EB9191" />
          </g>
        </svg>
      )}

      {variant === "compass" && (
        <svg viewBox="0 0 460 460" fill="none" className={styles.svg}>
          <g className={styles.spinSlow}>
            <circle cx="230" cy="230" r="196" stroke="#5A5AE1" strokeOpacity="0.36" strokeWidth="1.5" strokeDasharray="2 10" />
            <circle cx="230" cy="230" r="144" stroke="#EB9191" strokeOpacity="0.34" strokeWidth="1.4" />
            <line x1="26" y1="230" x2="434" y2="230" stroke="#C8EC85" strokeOpacity="0.18" />
            <line x1="230" y1="26" x2="230" y2="434" stroke="#C8EC85" strokeOpacity="0.18" />
          </g>
          <g className={styles.spinReverse}>
            <rect x="134" y="134" width="192" height="192" rx="28" transform="rotate(45 230 230)" stroke="#C8EC85" strokeOpacity="0.36" strokeWidth="1.5" strokeDasharray="3 8" />
            <circle cx="230" cy="86" r="5" fill="#C8EC85" />
            <circle cx="230" cy="374" r="4" fill="#E66464" />
          </g>
        </svg>
      )}

      {variant === "prism" && (
        <svg viewBox="0 0 460 460" fill="none" className={styles.svg}>
          <g className={styles.breathe}>
            <use href="#mt-mark" transform="translate(96 126) scale(2.6)" stroke="#EB9191" strokeWidth="0.7" strokeOpacity="0.36" fill="#5A5AE1" fillOpacity="0.06" />
          </g>
          <g className={styles.spinSlow}>
            <circle cx="230" cy="230" r="196" stroke="#5A5AE1" strokeOpacity="0.32" strokeWidth="1.5" strokeDasharray="3 9" />
            <circle cx="230" cy="230" r="144" stroke="#C8EC85" strokeOpacity="0.28" strokeWidth="1.4" strokeDasharray="2 8" />
            <circle cx="230" cy="34" r="5" fill="#C8EC85" />
          </g>
        </svg>
      )}

      {variant === "signal" && (
        <svg viewBox="0 0 460 460" fill="none" className={styles.svg}>
          <circle cx="230" cy="230" r="58" stroke="#EB9191" strokeOpacity="0.45" strokeWidth="1.5" className={styles.pulseA} />
          <circle cx="230" cy="230" r="118" stroke="#5A5AE1" strokeOpacity="0.38" strokeWidth="1.5" className={styles.pulseB} />
          <circle cx="230" cy="230" r="184" stroke="#C8EC85" strokeOpacity="0.32" strokeWidth="1.5" className={styles.pulseC} />
          <g className={styles.spinSlow}>
            <path d="M58 260 Q230 165 402 225" stroke="#E66464" strokeOpacity="0.35" strokeDasharray="3 6" />
            <circle cx="230" cy="230" r="5" fill="#EB9191" />
          </g>
        </svg>
      )}

      {variant === "pulse" && (
        <svg viewBox="0 0 460 460" fill="none" className={styles.svg}>
          <circle cx="230" cy="230" r="64" stroke="#EB9191" strokeOpacity="0.45" strokeWidth="1.5" className={styles.pulseA} />
          <circle cx="230" cy="230" r="128" stroke="#5A5AE1" strokeOpacity="0.38" strokeWidth="1.5" className={styles.pulseB} />
          <circle cx="230" cy="230" r="192" stroke="#C8EC85" strokeOpacity="0.3" strokeWidth="1.5" className={styles.pulseC} />
          <circle cx="230" cy="230" r="6" fill="#C8EC85" className={styles.breathe} />
        </svg>
      )}
    </PageHeroBackdrop>
  );
}

export function PageHero({
  eyebrow,
  title,
  accent,
  lede,
  actions,
  titleId = "page-title",
  variant = "constellation",
}: Props) {
  return (
    <section className={`page-hero ${styles.hero}`} aria-labelledby={titleId}>
      <HeroBackdrop variant={variant} />
      <div className={styles.content}>
        <p className={`page-hero__eyebrow mono ${styles.eyebrow}`}>{eyebrow}</p>
        <h1 id={titleId} className={`page-hero__title ${styles.title}`}>
          <span className={styles.line}>{title}</span>
          {accent && <em className={styles.accent}>{accent}</em>}
        </h1>
        {lede && <p className={`page-hero__lede ${styles.lede}`}>{lede}</p>}
        {actions && <div className={`page-hero__actions ${styles.actions}`}>{actions}</div>}
      </div>
    </section>
  );
}
