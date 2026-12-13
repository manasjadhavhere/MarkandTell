import type { Metadata } from "next";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { PageHero } from "@/components/PageHero";
import { articles, insightCategories } from "@/content/articles";
import s from "@/components/page.module.css";

const hasArticles = articles.length > 0;

export const metadata: Metadata = {
  title: "Insights",
  description:
    "Perspectives on branding, culture, creativity, technology and the changing world of marketing from MarkandTell.",
  alternates: { canonical: "/insights" },
  // Keep the index out of search until there is an article to read.
  robots: hasArticles ? undefined : { index: false, follow: true },
};

const dateFormat = new Intl.DateTimeFormat("en-IN", { dateStyle: "long", timeZone: "UTC" });

export default function InsightsPage() {
  const sorted = [...articles].sort((a, b) => b.date.localeCompare(a.date));

  return (
    <div className="page">
      <PageHero
        eyebrow="Insights"
        title="Ideas"
        accent="worth telling."
        variant="signal"
        lede="An editorial space for curious minds, ambitious brands and better marketing conversations. Explore perspectives on strategy, creativity, culture, technology and growth."
      />

      <section className="section section--tight" aria-labelledby="categories-title">
        <h2 id="categories-title" className="mono" style={{ marginBottom: 18, textAlign: "center" }} data-anim="up">
          Explore by category
        </h2>
        <ul className={s.tags} style={{ justifyContent: "center" }} data-stagger="55">
          {insightCategories.map((category) => (
            <li key={category} data-anim="scale">
              {category}
            </li>
          ))}
        </ul>
      </section>

      <section className="section" aria-labelledby="articles-title">
        <div className="glow-shell" data-anim="up">
          <div className="glow-inner" data-spotlight="flat">
            <h2 id="articles-title" className="section__title" style={{ marginBottom: 24 }} data-anim="blur">
              {hasArticles ? (
                <>
                  The thinking behind <em>better marketing.</em>
                </>
              ) : (
                <>
                  The first articles are <em>on their way.</em>
                </>
              )}
            </h2>
            {hasArticles ? (
              <ul className={s.cols2} data-stagger="100">
                {sorted.map((article) => (
                  <li key={article.slug} className={s.card} data-anim="up">
                    <p className="mono" style={{ color: "var(--muted)" }}>
                      {article.category} &nbsp;/&nbsp;{" "}
                      <time dateTime={article.date}>{dateFormat.format(new Date(article.date))}</time>
                    </p>
                    <h3 className={s.cardTitle} style={{ marginTop: 14, color: "#ffffff" }}>
                      <Link href={`/insights/${article.slug}`}>{article.title}</Link>
                    </h3>
                    <p style={{ marginTop: 10, color: "var(--muted)" }}>{article.description}</p>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="section__lede" data-anim="up" data-delay="100">
                We publish articles when they are finished, not before. Until then, the best way to hear
                our thinking is to start a conversation.
              </p>
            )}
          </div>
        </div>
      </section>

      <CtaBand
        title="Better questions lead to"
        accent="better ideas."
        text="Tell us what you’re building and we’ll explore the right starting point."
        cta="Let’s make a mark"
      />
    </div>
  );
}
