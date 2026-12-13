import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageHero } from "@/components/PageHero";
import { getLegalPage } from "@/content/legal";
import s from "@/components/page.module.css";

export function generateMetadata(): Metadata {
  const page = getLegalPage("privacy");
  return page
    ? { title: page.title, alternates: { canonical: "/privacy" } }
    : { robots: { index: false } };
}

export default function PrivacyPage() {
  const page = getLegalPage("privacy");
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
