import type { Metadata } from "next";
import { isLocale, type Locale } from "@/lib/i18n/config";
import { pageMetadata } from "@/lib/i18n/metadata";
import { BRAND } from "@/lib/brand";
import { privacy } from "@/lib/i18n/privacy";
import { privacyVino } from "@/lib/i18n/privacy-vino";
import { branded } from "@/lib/i18n/variant";
import "../legal.css";

const dict = () => (BRAND.id === "vino" ? branded(privacyVino) : privacy);

type Params = { params: Promise<{ locale: string }> };

function localeOf(params: { locale: string }): Locale {
  return isLocale(params.locale) ? params.locale : "es";
}

export async function generateMetadata(props: Params): Promise<Metadata> {
  const params = await props.params;
  const locale = localeOf(params);
  return pageMetadata(locale, "/privacy", dict()[locale].meta);
}

export default async function PrivacyPage(props: Params) {
  const params = await props.params;
  const d = dict()[localeOf(params)];

  return (
    <main id="main" className="pg-legal">
      <div className="legal-wrap">
        <p className="eyebrow">{d.eyebrow}</p>
        <h1>{d.title}</h1>
        <p className="legal-meta">{d.effective}</p>

        <p>{d.intro}</p>

        <h2>{d.notH}</h2>
        <ul>
          {d.notList.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>

        <h2>{d.measureH}</h2>
        <p>{d.measureBody}</p>
        <ul>
          {d.measureList.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
        <p>{d.measureWithdraw}</p>
        {BRAND.id !== "vino" && <p>{d.tracking}</p>}

        <h2>{d.deviceH}</h2>
        <p>{d.deviceBody}</p>

        <h2>{d.contactH}</h2>
        <p>{d.contactBody}</p>

        <h2>{d.outreachH}</h2>
        <p>{d.outreachBody}</p>

        <h2>{d.hostingH}</h2>
        <p>{d.hostingBody}</p>

        <h2>{d.transfersH}</h2>
        <p>{d.transfers}</p>

        <h2>{d.clientH}</h2>
        <p>{d.clientBody}</p>

        <h2>{d.rightsH}</h2>
        <p>{d.rightsBody}</p>

        <h2>{d.procedureH}</h2>
        <p>{d.procedure}</p>
        <p>{d.timing}</p>

        <h2>{d.contactHeading}</h2>
        <p>
          <a className="hit" href={`mailto:${BRAND.email}`}>
            {BRAND.email}
          </a>
        </p>

        <div className="legal-note">
          <p>{d.note}</p>
        </div>
      </div>
    </main>
  );
}
