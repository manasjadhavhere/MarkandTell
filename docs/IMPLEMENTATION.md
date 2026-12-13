# MarkandTell website implementation plan

Build a production React website for MarkandTell, the independent creative and digital marketing agency in Mumbai. Recreate **The Constellation** as the homepage and carry its typography, palette, imagery and spacing through the rest of the site.

## Project references

- [The Constellation](../reference/constellation-prototype/constellation.html) defines the homepage composition, motion and interactions. Open it at desktop and phone sizes before porting it. Capture the opening view, the assembled emblem and the transition into Selected Work as comparison points.
- [Revised website copy](../content/MarkandTell_Website_Content_Revised.docx) supplies the sitemap, service descriptions, MARKTELL method, enquiry fields and publishing notes.
- [Original logo artwork](../brand/logo-transparent.pdf), [transparent lockup](../brand/logo-lockup-transparent.png) and the [brand colour sheet](../brand/brand-colour-sheet.jpeg) supply the brand assets. Reuse the vector paths and cropped wordmark already used by the prototype.

Keep **“Ideas become visible.”** as the proposed homepage headline so the three-beat animation follows the reference. Use **“We Build, You Grow, They Notice.”** as the brand promise in the site copy and footer.

## Homepage

| Section | Implementation |
| --- | --- |
| Header | Reuse the wordmark, compact navigation and prominent **Start a project** action. Keep Home, Work, Services, Industries, About, Insights and Contact reachable through the site navigation. Use a keyboard-accessible menu on small screens. |
| Constellation hero | Preserve the oversized three-line headline, italic final line, dark star field, and three-part arrangement of **Strategy**, **Storytelling** and **Design**. Port the scroll-dependent type reveal and particle assembly using the prototype’s actual emblem geometry and timing. Keep the stage sticky where viewport height permits and let normal scrolling carry the visitor into Work. **Let’s make a mark** opens Contact. **Explore our work** jumps to the homepage Work section. |
| Selected work | Recreate the light section and the progressive spread of the three **Points**, **Currents** and **Constellation** studies. Label the work as self-initiated and link it to the full identity case. Present all three figures in document order with captions in the static layout. |
| Studio and capabilities | Keep the studio introduction and four overview accordions. Use native disclosures and link to the full eight-service list. Link the studio introduction to About and the MARKTELL method. |
| Contact and footer | Keep the closing headline and carry the project enquiry through to the full Contact page. Reuse the enquiry component if a form is displayed inline. Include the brand promise, Mumbai location and published destinations in the shared footer. |

Use the preview’s charcoal hero, pale Work section, metallic silver accents and its serif, sans-serif and monospace roles. Its CSS names Instrument Serif, Inter and IBM Plex Mono with system fallbacks. Use the original preview’s browser rendering as the comparison point when selecting and loading fonts. Give inner pages the same editorial hierarchy and contrast, with motion reserved for moments that help tell the story.

### Motion and accessibility

- Render the heading, actions, emblem fallback and sections as HTML on first load. Enable the animated presentation after Canvas 2D and `Path2D` initialize successfully. Preserve a complete static composition for reduced motion, short viewports, unavailable canvas and failed initialization.
- Adapt the existing renderer into a homepage-only client component. Use refs and CSS properties for frame updates. Keep the prototype’s separate scroll progress and ambient time. The **Pause ambient motion** control stops the autonomous movement while the visitor can still progress through the story by scrolling.
- Use native scrolling. Limit the canvas pixel density and particle count on mobile, pause the frame loop when the stage is offscreen or the tab is hidden, and remove listeners, observers and scheduled frames when the component unmounts. Avoid loading the renderer on inner pages.
- Make the canvas decorative to assistive technology and give the emblem one meaningful description. Keep a skip link, visible focus and a logical focus order. Ensure keyboard users can reach the next section and its links without stepping through the animation.

## Routes and content

| Routes | Content and behaviour |
| --- | --- |
| `/` | Constellation homepage with in-page Work and Studio anchors and links to the deeper pages. |
| `/work`, `/work/markandtell` | Work index and the self-initiated identity case. Explain the brief, concept and three artwork studies. Add client cases and category filters as approved work becomes available. |
| `/services` | Eight offerings from the revised copy, each with a stable anchor and an enquiry link. Carry a valid service selection to Contact using `/contact?service=<slug>`. |
| `/industries` | Ten target sectors from the revised copy. Describe each audience and business challenge. |
| `/about` | Mumbai studio, the MARK and TELL name, the three-part promise, agency beliefs and the eight-step MARKTELL method. |
| `/insights`, `/insights/[slug]` | Editorial index, categories and article template. Publish listings and detail routes for finished articles. Keep the Insights link out of public navigation until there is an article to read. |
| `/contact` | Enquiry form with optional service preselection and the studio’s approved public contact details. |
| `/privacy`, `/terms` | Footer-linked pages when approved text is available. |

Use descriptive page titles, summaries and share images. Generate a sitemap from public routes and published entries. Return a branded 404 for unknown or unpublished detail URLs. Verify direct access, refresh, in-page links and browser back/forward navigation.

## React architecture

Use **Next.js App Router, React and TypeScript** in a `website/` directory. Pre-render the marketing pages and published detail routes wherever practical. Share the header, footer, page layout, call-to-action styles and design tokens. Add client components for the constellation scene, mobile menu and interactive form. Keep the visual styles in CSS with shared tokens and page-specific styles near their components. Store the initial copy, services, industries, projects and articles in typed files in the project.

```text
website/
  src/app/                         Pages, shared layout, metadata and enquiry endpoint
  src/components/                  Shared navigation, footer, disclosures and enquiry form
  src/features/constellation/      Hero component, scene renderer and emblem geometry
  src/content/                     Page copy, services, industries, cases and articles
  public/brand/                    Wordmark, emblem, favicon and publishable artwork
```

Framework references for [route handlers](https://nextjs.org/docs/app/getting-started/route-handlers), [pre-rendered detail pages](https://nextjs.org/docs/app/api-reference/functions/generate-static-params) and [page metadata](https://nextjs.org/docs/app/getting-started/metadata-and-og-images).

## Production enquiries

Collect name, work email, company or brand, and the project objective. Offer optional phone, website or social URL, service selection and budget or timeline. Keep **Not sure yet** available as a service option.

Submit to `POST /api/enquiries` and validate required values, lengths and allowed options on the server. Send through a server-side adapter to the chosen email or CRM destination. Show an accessible sending state, field and delivery errors, and a confirmation after the destination accepts the enquiry. Preserve entered values on failure. Prevent duplicate sends on repeat clicks or retries using a stable submission ID and provider or server-side deduplication. Keep provider credentials and the destination in server configuration. Apply rate limiting and exclude enquiry contents from application logs.

Use the prototype’s **Download project brief** as the clearly labelled local action during design review while delivery is being set up. Connect and test real delivery before enabling public submissions. Place the approved privacy notice beside the submit action.

## Build order and acceptance

1. **Port the homepage.** Set up the React project, shared layout and design tokens. Build the static Constellation page first, then port the scroll sequence and ambient motion. Compare the opening, assembly and Work transition with the prototype on desktop and mobile.
2. **Build out the site.** Add all routes and content templates, link the identity case and services, and check direct links, browser history, menus and the 404. Keep proposed articles and unapproved projects out of the public build.
3. **Connect the enquiry workflow.** Configure the destination and test valid submissions, invalid fields, provider failure, retry and duplicate prevention. Verify receipt at the chosen destination.
4. **Verify the production build.** Run the build, type checking and linting. Check responsive layout at 320 px, 390 px, tablet and wide desktop widths. Exercise Chromium, Firefox and Safari, including touch on iOS and Android. Verify keyboard navigation, reduced motion, the static fallback and that offscreen animation stops. Check that the animated hero starts without shifting the page and that indexable routes render useful HTML with correct metadata.
5. **Release with approved launch inputs.** Confirm the headline and final copy, service scope, public contact details, privacy and terms, the enquiry destination and production domain. Publish approved cases and completed Insights articles as they become available. Verify production links and an end-to-end enquiry after release.
