import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { getLegalPage } from "@/content/legal";
import s from "@/components/page.module.css";

export function generateMetadata(): Metadata {
  const page = getLegalPage("terms");
  return page
    ? { title: page.title, alternates: { canonical: "/terms" } }
    : { robots: { index: false } };
}

export default function TermsPage() {
  const page = getLegalPage("terms");
  if (!page) notFound();
  return (
    <div className="page">
      <PageHero
        eyebrow="Legal"
        title={page.title}
        variant="orbit"
        lede={page.updated ? `Last updated ${page.updated}` : undefined}
      />
      <article className="section">
        <div className={s.prose} data-stagger="70">
          {page.body.map((paragraph) => (
            <p key={paragraph} data-anim="up">
              {paragraph}
            </p>
          ))}
        </div>
      </article>
    </div>
  );
}
