import Link from "next/link";
import { PageHero } from "@/components/PageHero";

export default function NotFound() {
  return (
    <div className="page">
      <PageHero
        eyebrow="Error 404"
        title="This page"
        accent="isn’t on the map."
        variant="constellation"
        lede="The page you were looking for doesn’t exist, or hasn’t been published yet. Let’s get you back to something worth reading."
        actions={
          <>
            <Link className="btn" href="/">
              Back to home <span className="btn-dot" aria-hidden="true" />
            </Link>
            <Link className="link-under" href="/work">
              Explore our work <span aria-hidden="true">→</span>
            </Link>
          </>
        }
      />
    </div>
  );
}
