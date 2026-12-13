# MarkandTell website

Next.js (App Router) · React · TypeScript. Pre-rendered marketing pages, one client-side
homepage scene, and a server endpoint for project enquiries.

```powershell
npm install
npm run dev      # development server on http://localhost:3000
npm run lint
npm run build    # type-checks and pre-renders every route
npm start        # serve the production build
```

## Structure

```text
src/
  app/                       Routes, shared layout, metadata, sitemap, robots, share image
    api/enquiries/route.ts   POST /api/enquiries
  components/                Header (mobile menu), footer, page hero, CTA band, disclosures, enquiry form
  features/constellation/    Homepage only: hero component, canvas scene, emblem geometry, scroll effects, CSS
  content/                   Typed copy: site, services, industries, about, projects, articles, legal
  lib/enquiries/             Validation (shared), delivery adapter, rate limit + de-duplication
  fonts/                     Self-hosted Inter, Instrument Serif, IBM Plex Mono (+ licences)
public/brand/                Wordmark, emblem and lockup
```

Design tokens (palette, spacing, type roles) live at the top of `src/app/globals.css`.
The homepage renderer is only imported by the homepage, so inner pages never load it.

## Editing content

All copy is in `src/content/`:

- **Services / industries / method** — edit the arrays; services also feed `/contact?service=<slug>`.
- **Work** — add a project to `projects.ts` and set `published: true` once it is approved.
  Only published projects get a route, a link and a sitemap entry.
- **Insights** — add finished articles to `articles.ts`. While the list is empty the Insights
  link is hidden from navigation, the index is `noindex`, and the sitemap omits it.
- **Privacy / Terms** — add approved paragraphs to `body` in `legal.ts`. Pages without text
  return the branded 404 and are not linked from the footer.

## Environment

Copy `.env.example` to `.env.local`. Contact details are rendered only when provided.

| Variable | Purpose |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Production origin (metadata, sitemap, robots) |
| `NEXT_PUBLIC_CONTACT_EMAIL`, `NEXT_PUBLIC_CONTACT_PHONE`, `NEXT_PUBLIC_SOCIAL_LINKS` | Approved public contact details |
| `ENQUIRY_SUBMISSIONS` | Set to `enabled` to turn on public submissions |
| `RESEND_API_KEY`, `ENQUIRY_TO`, `ENQUIRY_FROM` | Email delivery via Resend (server only) |
| `ENQUIRY_WEBHOOK_URL`, `ENQUIRY_WEBHOOK_SECRET` | CRM / webhook delivery alternative (server only) |

### Enquiries

Until delivery is configured **and** `ENQUIRY_SUBMISSIONS=enabled`, forms run in design-review
mode: nothing is sent and the action is the clearly labelled **Download project brief**.
The flag is read at build time, so rebuild after changing it.

When enabled, `POST /api/enquiries` validates every field on the server, applies a same-origin
check, a honeypot and an in-memory rate limit, de-duplicates by a stable submission ID (also
sent to the provider as an idempotency key) and never logs enquiry contents. To use a CRM
instead of email, replace `deliverEnquiry` in `src/lib/enquiries/delivery.ts`. The in-memory
rate limit and de-duplication protect a single instance; use a shared store when scaling out.
