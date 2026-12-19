import type { Metadata } from "next";
import Link from "@/components/site/Link";
import { Fragment } from "react";
import CredentialList from "@/components/site/CredentialList";
import Media from "@/components/site/Media";
import Reveal from "@/components/site/Reveal";
import TitlePaint from "@/components/site/TitlePaint";
import { CREDENTIALS } from "@/lib/credentials";
import { about as aboutCardon, aboutVino } from "@/lib/i18n/about";
import { BRAND } from "@/lib/brand";
import { isLocale, localePath, type Locale } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/i18n/metadata";
import { rich } from "@/lib/i18n/rich";
import { site } from "@/lib/i18n/site";
import "./about.css";

type Params = { params: Promise<{ locale: string }> };

/** Cardon's story for any business, or the wine brand's (bead hq-3f6ut.3). */
const about = BRAND.id === "vino" ? aboutVino : aboutCardon;

function localeOf(params: { locale: string }): Locale {
  return isLocale(params.locale) ? params.locale : "es";
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  const params = await props.params;
  const locale = localeOf(params);
  return pageMetadata(locale, "/about", about[locale].meta);
}

export default async function AboutPage(props: Params) {
  const params = await props.params;
  const locale = localeOf(params);
  const d = about[locale];
  const s = site[locale];
  const href = (path: string) => localePath(locale, path);

  // Only the last chapter carries the credentials line, so the empty strings
  // give every chapter one shape and the render stays a plain truthiness test.
  const chapters = [
    { ...d.mission, credK: "", cred: "" },
    { ...d.beliefs, credK: "", cred: "" },
    d.how,
  ];

  return (
    <main id="main" className="pg-about">
      <span id="top" />

      {/* ============================ HERO ============================ */}
      <section className="hero" aria-labelledby="about-title">
        <TitlePaint />
        <div className="container">
          <div className="hero-grid">
          <div className="hero-copy">
            <p className="eyebrow">{d.hero.eyebrow}</p>
            <h1 id="about-title">
              {d.hero.title}
              <br />
              <span className="accent">{d.hero.titleAccent}</span>
            </h1>
            <p className="hero-sub">{d.hero.sub}</p>
            <p className="brandline">{s.brandline}</p>
          </div>
          {/* The one full-colour photograph on the page, beside the sentence
              that says where we come from. */}
          <Media
            className="hero-photo"
            slot="about/cellar"
            src="/media/about/cellar.webp"
            tone="full"
            priority
            caption={d.media.bandCap}
            alt={d.media.bandAlt}
          />
          </div>
        </div>
      </section>

      {/* ============================ CHAPTERS ============================ */}
      {chapters.map((chapter, i) => (
        <Fragment key={chapter.kicker}>
          <section
            className={"section about-chapter" + (i === 0 ? " rule-top" : "")}
            aria-labelledby={"about-ch-" + i}
          >
            <div className="container">
              <Reveal>
                <div className="about-split">
                  <div className="about-head">
                    <span className="kicker">{chapter.kicker}</span>
                    <h2 id={"about-ch-" + i}>{chapter.title}</h2>
                  </div>
                  <div className="about-prose">
                    {chapter.body.map((para) => (
                      <p key={para}>{para}</p>
                    ))}
                    {chapter.cred ? (
                      <p className="about-cred">
                        <span className="about-cred-k mono">{chapter.credK}</span>
                        <span className="about-cred-v">{chapter.cred}</span>
                      </p>
                    ) : null}
                  </div>
                </div>
              </Reveal>
            </div>
          </section>
          {/* The certificates right after the mission, the chapter that names
              the founder who holds them. */}
          {i === 0 ? (
            <section className="section about-chapter about-creds" aria-labelledby="about-creds-title">
              <div className="container">
                <Reveal>
                  <div className="about-split">
                    <div className="about-head">
                      <span className="kicker">{d.credentials.kicker}</span>
                      <h2 id="about-creds-title">{d.credentials.title}</h2>
                    </div>
                    <div className="about-prose">
                      <CredentialList credentials={CREDENTIALS} locale={locale} copy={d.credentials} />
                    </div>
                  </div>
                </Reveal>
              </div>
            </section>
          ) : null}
        </Fragment>
      ))}

      {/* ============================ DIAGNOSTIC ============================ */}
      <section
        className="section diagnostic rule-top"
        id="diagnostic"
        aria-labelledby="diag-title"
      >
        <div className="container">
          <Reveal>
            <div className="diag-inner">
              <div className="diag-lead">
                <span className="kicker clay">{s.diag.kicker}</span>
                <h2 id="diag-title">{s.diag.title}</h2>
                <p className="diag-desc">{d.diagDesc}</p>
                <div className="diag-actions">
                  <Link className="cta cta-lg" href={href("/contacto")}>
                    {s.diag.cta}
                  </Link>
                </div>
                <p className="diag-price">{rich(s.diag.price)}</p>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
