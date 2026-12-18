import type { Metadata } from "next";
import Link from "@/components/site/Link";
import StandaloneBuilder from "@/components/contact/StandaloneBuilder";
import { builder } from "@/lib/i18n/builder";
import AdsFee from "@/components/pages/precios/AdsFee";
import ModuleFloors from "@/components/pages/precios/ModuleFloors";
import MixExample from "@/components/pages/precios/MixExample";
import PricingDetails from "@/components/pages/precios/PricingDetails";
import WebPackages from "@/components/pages/precios/WebPackages";
import LizardPeek from "@/components/site/LizardPeek";
import Media from "@/components/site/Media";
import Reveal from "@/components/site/Reveal";
import TitlePaint from "@/components/site/TitlePaint";
import { isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/i18n/metadata";
import { precios } from "@/lib/i18n/precios";
import { rich } from "@/lib/i18n/rich";
import { site } from "@/lib/i18n/site";
import { BRAND } from "@/lib/brand";
import "../services.css";
import "./precios.css";
import "@/components/site/lizard-peek.css";

type Params = { params: Promise<{ locale: string }> };

/** The cardon build prices websites, ads and custom software; the wine brand
    prices the modules (bead hq-3f6ut.3). Chosen at build time. */
const cardon = BRAND.id === "cardon";

function localeOf(params: { locale: string }): Locale {
  return isLocale(params.locale) ? params.locale : "es";
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  const params = await props.params;
  const locale = localeOf(params);
  return pageMetadata(locale, "/precios", cardon ? precios[locale].cardon.meta : precios[locale].meta);
}

/**
 * The pricing page, the one page that prints figures, and every figure it
 * prints is read out of lib/pricing.ts. Since the arc of 2026-09-28 it
 * carries the three services in the order the site sells them: the website
 * packages by feature (WebPackages, shared with /sitios-web), ad management
 * on a base plus a fee per contact (AdsFee, shared with /anuncios), and the software modules
 * (the floors, the combinations, the monthly, the terms, unchanged). Between
 * the terms and the close, four things that are never on the invoice.
 *
 * What may appear for the modules is still pricing-modules.md 8.1: one entry
 * price per module next to the build that produced it, worked examples at the
 * entry size, the combination and annual rules as policy, the terms, and the
 * line that says the Diagnostico sets the quote. Never the per-size table.
 *
 * Since bead hq-3f6ut.3 the page is split by brand. cardondigital.com shows
 * the websites, the ads and custom software, which has no published price and
 * gets the line that says how it is quoted; no module, no builder (its
 * software group sells the modules) and no founding winery. The wine brand
 * shows the builder and the modules, without the website and ads sections.
 */
export default async function PreciosPage(props: Params) {
  const params = await props.params;
  const locale = localeOf(params);
  const d = precios[locale];
  const s = site[locale];
  const b = builder[locale];
  const href = (path: string) => localePath(locale, path);

  return (
    <main id="main" className="pg-svc pg-precios">
      <span id="top" />

      {/* ============================ HERO ============================ */}
      <section className="hero" aria-label={d.hero.aria}>
        <TitlePaint />
        <div className="container">
          <Reveal>
            <div className="hero-grid">
            <div className="hero-copy">
              <p className="eyebrow">{d.hero.eyebrow}</p>
              <h1>
                {d.hero.t1}
                <br />
                <span className="accent">{d.hero.accent}</span>
              </h1>
              <p className="hero-sub">{rich(cardon ? d.cardon.sub : d.vino.sub)}</p>
              <div className="hero-actions">
                <Link className="cta" href={href("/contacto")}>
                  {s.diag.cta}
                </Link>
                {/* The first price list: the website packages on cardon, the modules on the wine brand. */}
                <a className="btn-ghost" href={cardon ? "#paquetes" : "#software"}>
                  {d.hero.ctaFloors}
                </a>
              </div>
              <p className="hero-proof">{cardon ? d.hero.proof : d.vino.proof}</p>
            </div>
            {/* The day the ownership promise is kept, beside the sentence that makes it. */}
            <Media
              className="hero-photo"
              slot="precios/handover"
              src="/media/precios/handover.webp"
              tone="full"
              priority
              caption={cardon ? d.cardon.handoverCap : d.media.handoverCap}
              alt={d.media.handoverAlt}
            />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============================ BUILD YOUR PACKAGE ============================
          The package builder (Daniel, 2026-10-16), folded away so the price
          list below still reads first; it sends its package to /contacto. */}
      {!cardon && (
      <section className="section pr-builder" id="arme" aria-labelledby="pb-title">
        <div className="container">
          <div className="section-head">
            <span className="kicker">{b.kicker}</span>
            <h2 id="pb-title">{b.title}</h2>
          </div>
          <StandaloneBuilder />
        </div>
      </section>
      )}

      {cardon && (
        <>
          {/* ============================ WEBSITES ============================ */}
          <WebPackages
            locale={locale}
            kicker={d.hero.web.kicker}
            more={{ href: href("/sitios-web"), label: d.hero.web.more }}
          />

          {/* ============================ ADS ============================ */}
          <AdsFee
            locale={locale}
            kicker={d.hero.adsHead.kicker}
            more={{ href: href("/anuncios"), label: d.hero.adsHead.more }}
          />

          {/* ======================= CUSTOM SOFTWARE =======================
              No figure: custom software is quoted after the diagnostic. */}
          <section className="section pr-software-head" id="software" aria-labelledby="sw-title">
            <div className="container">
              <Reveal>
                <div className="section-head">
                  <span className="kicker">{d.cardon.software.kicker}</span>
                  <h2 id="sw-title">{d.cardon.software.title}</h2>
                  <p className="section-sub">{d.cardon.software.sub}</p>
                </div>
                <p className="more-link">
                  <Link href={href("/software")}>{d.cardon.software.more}</Link>
                </p>
              </Reveal>
            </div>
          </section>
        </>
      )}

      {!cardon && (
        <>
      {/* ============================ SOFTWARE ============================ */}
      <section className="section pr-software-head" id="software" aria-labelledby="sw-title">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <span className="kicker">{d.hero.softwareHead.kicker}</span>
              <h2 id="sw-title">{d.hero.softwareHead.title}</h2>
              <p className="section-sub">{d.hero.softwareHead.sub}</p>
            </div>
            <p className="more-link">
              <Link href={href("/software")}>{d.hero.softwareHead.more}</Link>
            </p>
          </Reveal>
        </div>
      </section>

      <ModuleFloors locale={locale} />
      <MixExample locale={locale} />
      <PricingDetails locale={locale} />

      {/* ============================ WEBSITES ============================
          The winery's website (bead hq-60dkt): one line and the link to its
          page, where the packages and their prices are. */}
      <section className="section pr-software-head" id="sitios" aria-labelledby="web-title">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <span className="kicker">{d.vino.web.kicker}</span>
              <h2 id="web-title">{d.vino.web.title}</h2>
              <p className="section-sub">{d.vino.web.sub}</p>
            </div>
            <p className="more-link">
              <Link href={href("/sitios-web")}>{d.vino.web.more}</Link>
            </p>
          </Reveal>
        </div>
      </section>

      {/* The founding-client slot (BUSINESS-PLAN.md 5.4), one winery, through 31 December 2026. */}
      <section className="section pr-founding" aria-label={d.hero.softwareHead.founding.kicker}>
        <div className="container">
          <Reveal>
            <div className="founding lizard-peek-host">
              <span className="kicker clay">{d.hero.softwareHead.founding.kicker}</span>
              <p className="founding-lead">{rich(d.hero.softwareHead.founding.lead)}</p>
              <p className="founding-body">{d.hero.softwareHead.founding.body}</p>
              {/* The one easter egg on this page, over the card's top edge. */}
              <LizardPeek />
            </div>
          </Reveal>
        </div>
      </section>

        </>
      )}

      {/* ============================ WHAT WE DO NOT DO ============================ */}
      <section className="section pr-notdo" aria-labelledby="notdo-title">
        <div className="container">
          <Reveal>
            <div className="section-head">
              <span className="kicker gold">{d.hero.notDo.kicker}</span>
              <h2 id="notdo-title">{cardon ? d.hero.notDo.title : d.vino.notDo.title}</h2>
            </div>
            <ul className="notdo-list">
              {(cardon ? d.hero.notDo.items : d.vino.notDo.items).map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>

      {/* ============================ DIAGNOSTIC ============================ */}
      <section className="section diagnostic" id="diagnostic" aria-labelledby="diag-title">
        <div className="container">
          <Reveal>
            <div className={cardon ? "diag-inner" : "diag-inner diag-inner-photo"}>
              <div className="diag-lead">
                <span className="kicker clay">{s.diag.kicker}</span>
                <h2 id="diag-title">{s.diag.title}</h2>
                <p className="diag-desc">{cardon ? d.cardon.closeDesc : d.close.desc}</p>
                <div className="diag-actions">
                  <Link className="cta cta-lg" href={href("/contacto")}>
                    {s.diag.cta}
                  </Link>
                </div>
                <p className="diag-price">{rich(s.diag.price)}</p>
              </div>
              {/* The session photo is a barrel cellar: the wine brand's. */}
              {!cardon && (
              <Media
                className="diag-photo"
                slot="precios/diagnostic-session"
                src="/media/precios/diagnostic-session.webp"
                caption={d.media.diagCap}
                alt={d.media.diagAlt}
              />
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
