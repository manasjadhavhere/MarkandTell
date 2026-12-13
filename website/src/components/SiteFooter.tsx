import Link from "next/link";
import { EmblemSolid } from "@/components/Emblem";
import { allNav, contactDetails, legalNav, site } from "@/content/site";
import { services } from "@/content/services";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  const year = new Date().getFullYear();
  const { email, phone, socials } = contactDetails;
  const hasContact = Boolean(email || phone || socials.length);

  return (
    <footer className={styles.footer}>
      <div className={styles.card} data-anim="up">
        <div className={styles.hero}>
          <div className={styles.heroCopy}>
            <h2 className={styles.headline}>
              Ready to be <em>noticed?</em>
            </h2>
            <p className={styles.subcopy}>
              Every brand has a next chapter. Let’s make yours worth telling.
            </p>
          </div>
          <div className={styles.actions}>
            <Link href="/contact" className="btn btn--solid">
              Start a project <span className="btn-dot" aria-hidden="true" />
            </Link>
            <span className={styles.or} aria-hidden="true">
              or
            </span>
            <Link href="/services" className="btn">
              Explore services <span className="btn-dot" aria-hidden="true" />
            </Link>
          </div>
        </div>

        <hr className={styles.divider} />

        <div className={styles.columns} data-stagger="70">
          <div className={styles.markBlock} data-anim="up">
            <Link href="/" className={styles.emblemBadge} aria-label={`${site.name} home`}>
              <span className={styles.emblemRing}>
                <EmblemSolid className={styles.emblemSvg} />
              </span>
              <span className={styles.brandName}>{site.name}</span>
            </Link>
            <p className={styles.promise}>{site.tagline}</p>
            <p className={styles.descriptor}>
              {site.descriptor}, {site.location}.
            </p>
          </div>

          <nav className={styles.column} aria-label="Footer navigation" data-anim="up">
            <h3 className="mono">Explore</h3>
            <ul>
              {allNav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav className={styles.column} aria-label="Services" data-anim="up">
            <h3 className="mono">Services</h3>
            <ul>
              {services.slice(0, 5).map((service) => (
                <li key={service.slug}>
                  <Link href={`/services#${service.slug}`}>{service.name}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.column} data-anim="up">
            <h3 className="mono">Studio</h3>
            <ul>
              <li>{site.location}</li>
              {email && (
                <li>
                  <a href={`mailto:${email}`}>{email}</a>
                </li>
              )}
              {phone && (
                <li>
                  <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a>
                </li>
              )}
              {socials.map((item) => (
                <li key={item.href}>
                  <a href={item.href} target="_blank" rel="noopener noreferrer">
                    {item.label}
                  </a>
                </li>
              ))}
              {!hasContact && (
                <li>
                  <Link href="/contact">Tell us about your project</Link>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      <div className={styles.bottom}>
        <span className={styles.legal}>
          {legalNav.map((item) => (
            <Link key={item.href} href={item.href} className="mono">
              {item.label}
            </Link>
          ))}
          <a href="#main" className="link-under">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </span>
        <span className="mono">
          {site.name} © {year} · {site.location}.
        </span>
      </div>
    </footer>
  );
}
