import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { EmblemDefs } from "@/components/Emblem";
import { MotionEngine } from "@/components/MotionEngine";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SiteSky } from "@/components/SiteSky";
import { site } from "@/content/site";
import "./globals.css";
import "./motion.css";

// Self-hosted (src/fonts) so builds and first paint never depend on a third party.
const sans = localFont({
  src: "../fonts/sora-latin-wght-normal.woff2",
  weight: "100 800",
  variable: "--font-sans",
  display: "swap",
});

const serif = localFont({
  src: [
    { path: "../fonts/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "../fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-serif",
  display: "swap",
});

const mono = localFont({
  src: "../fonts/ibm-plex-mono-latin-500-normal.woff2",
  weight: "500",
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} — ${site.descriptor}, Mumbai`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    locale: "en_IN",
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  themeColor: "#0c0d0f",
  colorScheme: "dark",
};

const INTRO_BOOTSTRAP = `(function(){try{if(location.pathname!=="/"||location.hash||window.scrollY>20)return;if(matchMedia("(prefers-reduced-motion: reduce)").matches)return;var n=performance.getEntriesByType&&performance.getEntriesByType("navigation")[0];var t=n?n.type:(performance.navigation&&performance.navigation.type===1?"reload":"navigate");if(t==="reload"||t==="back_forward")return;document.documentElement.classList.add("cn-intro","cn-intro-hold");}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en-IN"
      suppressHydrationWarning
      className={`${sans.variable} ${serif.variable} ${mono.variable}`}
    >
      <body>
        <script dangerouslySetInnerHTML={{ __html: INTRO_BOOTSTRAP }} />
        <a className="skip-link" href="#main">
          Skip to content
        </a>
        <EmblemDefs />
        <SiteSky />
        <MotionEngine />
        <SiteHeader />
        <main id="main" tabIndex={-1} style={{ position: "relative", zIndex: 1 }}>
          {children}
        </main>
        <SiteFooter />
      </body>
    </html>
  );
}
