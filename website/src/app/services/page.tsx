import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { services } from "@/content/services";
import s from "@/components/page.module.css";
import v from "./services.module.css";

export const metadata: Metadata = {
  title: "Services",
  description:
    "Brand strategy, social media, creative production, performance marketing, websites, SEO, email marketing and integrated campaigns from MarkandTell, Mumbai.",
  alternates: { canonical: "/services" },
};

const TONES = ["coral", "lime", "indigo", "glow"] as const;

export default function ServicesPage() {
  return (
    <div className="page">
      <PageHero
        eyebrow="Services"
        title="Good ideas deserve"
        accent="great execution."
        variant="orbit"
        lede="From the first question to the final creative, we bring the right mix of strategy, design, content and digital marketing to help your brand move forward. No unnecessary noise. Just work with a purpose."
        actions={
          <Link className="btn" href="/contact">
            Find the right service <span className="btn-dot" aria-hidden="true" />
          </Link>
        }
      />

      <nav className="section section--tight" aria-label="Services">
        <ul className={`${s.tags} ${v.navTags}`} data-stagger="40">
          {services.map((service) => (
            <li key={service.slug} data-anim="scale">
              <Link href={`#${service.slug}`}>
                {service.number} {service.name}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <section className={v.listSection} aria-label="All eight services">
        <div className={v.list}>
          {services.map((service, index) => {
            const tone = TONES[index % TONES.length];
            const isGlow = tone === "glow";
            const cardBody = (
              <>
                <div className={v.dots} aria-hidden="true">
                  <svg viewBox="0 0 180 180" fill="none">
                    <circle cx="90" cy="90" r="76" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 7" />
                    <circle cx="90" cy="90" r="52" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 6" />
                    <circle cx="90" cy="90" r="28" stroke="currentColor" strokeWidth="1.2" strokeDasharray="2 5" />
                  </svg>
                </div>

                <div className={v.cardHead}>
                  <span className={v.tag}>
                    {service.number} / {service.name}
                  </span>
                </div>

                <div className={v.cardBody}>
                  <div className={v.copy}>
                    <h2 id={`${service.slug}-title`}>{service.headline}</h2>
                    <p className={v.summary}>{service.summary}</p>
                    <ul className={v.caps} aria-label={`${service.name} capabilities`}>
                      {service.capabilities.map((capability) => (
                        <li key={capability}>{capability}</li>
                      ))}
                    </ul>
                  </div>

                  <div className={v.artFrame} aria-hidden="true">
                    <Image
                      src={`/art/services/${service.slug}.webp`}
                      alt=""
                      fill
                      sizes="(max-width: 560px) 100vw, 270px"
                      className={v.artImg}
                    />
                  </div>

                  <Link
                    className="circle-cta"
                    href={`/contact?service=${service.slug}`}
                    aria-label={`Enquire about ${service.name}`}
                  >
                    <span>Enquire</span>
                    <span>Now</span>
                  </Link>
                </div>
              </>
            );

            if (isGlow) {
              return (
                <article
                  key={service.slug}
                  id={service.slug}
                  className={`glow-shell ${v.glowCard}`}
                  aria-labelledby={`${service.slug}-title`}
                  data-anim="up"
                >
                  <div className={`glow-inner ${v.card} ${v.cardGlow}`} data-spotlight="flat">
                    {cardBody}
                  </div>
                </article>
              );
            }

            return (
              <article
                key={service.slug}
                id={service.slug}
                className={`${v.card} ${v[`card--${tone}`]}`}
                aria-labelledby={`${service.slug}-title`}
                data-anim="up"
              >
                {cardBody}
              </article>
            );
          })}
        </div>
      </section>

      <CtaBand
        title="Not sure where"
        accent="to begin?"
        text="You don’t need to know which service you need before talking to us. Tell us what your business is trying to achieve."
        cta="Let’s find your starting point"
        href="/contact?service=not-sure"
      />
    </div>
  );
}
