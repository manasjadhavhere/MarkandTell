import Link from "next/link";
import styles from "./CtaBand.module.css";

type Props = {
  title: string;
  accent?: string;
  text: string;
  cta: string;
  href?: string;
};

/** Closing call to action shared by the inner pages. */
export function CtaBand({ title, accent, text, cta, href = "/contact" }: Props) {
  return (
    <section className={styles.band} aria-labelledby="cta-title">
      <div className={styles.content}>
        <h2 id="cta-title" className={styles.title} data-anim="blur">
          {title}
          {accent && <em>{accent}</em>}
        </h2>
        <p className={styles.text} data-anim="up" data-delay="120">
          {text}
        </p>
      </div>
      <div className={styles.action} data-anim="scale" data-delay="180">
        <Link className="btn" href={href}>
          {cta} <span className="btn-dot" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
