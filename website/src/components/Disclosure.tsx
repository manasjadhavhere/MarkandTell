import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./Disclosure.module.css";

type Item = {
  id?: string;
  title: string;
  body: ReactNode;
  href?: string;
  linkLabel?: string;
};

/** Native <details> disclosures; no script required. */
export function DisclosureList({ items, openFirst = false }: { items: Item[]; openFirst?: boolean }) {
  return (
    <div className={styles.list}>
      {items.map((item, index) => (
        <details key={item.title} id={item.id} open={openFirst && index === 0}>
          <summary>{item.title}</summary>
          <div className={styles.body}>
            <p>{item.body}</p>
            {item.href && (
              <Link className="link-under" href={item.href}>
                {item.linkLabel ?? "Learn more"} <span aria-hidden="true">→</span>
              </Link>
            )}
          </div>
        </details>
      ))}
    </div>
  );
}
