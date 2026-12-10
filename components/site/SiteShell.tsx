import ContourField from "@/components/site/ContourField";
import ConsentGate from "@/components/consent/ConsentGate";
import { SiteTransitions } from "@/components/site/Link";
import MeasurementScripts from "@/components/consent/MeasurementScripts";
import Nav from "@/components/site/Nav";
import Footer from "@/components/site/Footer";
import { LocaleProvider } from "@/lib/i18n/LocaleProvider";
import { site } from "@/lib/i18n/site";
import { htmlLang, type Locale } from "@/lib/i18n/config";
import { fontVariables } from "@/lib/fonts";
import TitlePaint from "@/components/site/TitlePaint";
import LandingSource from "@/components/site/LandingSource";
import VisitCount from "@/components/site/VisitCount";
import { modeScript } from "@/lib/site/modeScript";
import { platform } from "@/lib/platform";

/**
 * The whole document: html with the locale lang attribute, the pre-paint mode
 * script, and the site chrome around the page. Two routes mount it, the locale
 * layout for every real page and the root 404 for addresses that never reach
 * the locale tree, so a missing page keeps the nav, the footer and a lang.
 */
export default function SiteShell({
  locale,
  children,
}: Readonly<{ locale: Locale; children: React.ReactNode }>) {
  const s = site[locale];

  return (
    <html
      lang={htmlLang[locale]}
      data-mode="light"
      className={fontVariables}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: modeScript }} />
        <MeasurementScripts />
      </head>
      <body>
        {/* Cross-fades in-site navigation (components/site/Link.tsx). */}
        <SiteTransitions>
          <LocaleProvider locale={locale}>
            <a className="sr-only" href="#main">
              {s.skipToContent}
            </a>
            <ContourField />
            <Nav />
            <TitlePaint />
            {children}
            <Footer locale={locale} />
            <LandingSource />
            {/* Vercel Web Analytics only exists on Vercel: on Cloudflare its
                /_vercel/insights endpoints are 404s (hq-lpqvp.6). */}
            {platform() !== "cloudflare" && <VisitCount />}
            <ConsentGate />
          </LocaleProvider>
        </SiteTransitions>
      </body>
    </html>
  );
}
