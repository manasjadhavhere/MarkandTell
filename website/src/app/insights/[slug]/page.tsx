import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { articles, getArticle } from "@/content/articles";
import s from "@/components/page.module.css";

export const dynamicParams = false;

/**
 * Only published articles produce routes. With none published Next.js has no
 * params to pre-render, so a placeholder keeps the segment valid; the page
 * itself returns the branded 404 for it.
 */
export function generateStaticParams() {
  return articles.length ? articles.map((article) => ({ slug: article.slug })) : [{ slug: "_" }];
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return { robots: { index: false } };
  return {
    title: article.title,
    description: article.description,
    alternates: { canonical: `/insights/${article.slug}` },
    openGraph: { type: "article", publishedTime: article.date },
  };
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  return (
    <div className="page">
      <PageHero
        eyebrow={article.category}
        title={article.title}
        variant="signal"
        lede={article.description}
        actions={
          <Link className="link-under" href="/insights">
            <span aria-hidden="true">←</span> All insights
          </Link>
        }
      />
      <article className="section">
        <div className={s.prose} data-stagger="70">
          {article.body.map((paragraph) => (
            <p key={paragraph} data-anim="up">
              {paragraph}
            </p>
          ))}
        </div>
      </article>
      <CtaBand
        title="Ready to be"
        accent="noticed?"
        text="Every brand has a next chapter. Let’s make yours worth telling."
        cta="Let’s make a mark"
      />
    </div>
  );
}
