import Link from "next/link";
import { ArrowLeft, Mail } from "@/components/icons";
import { getLang } from "@/lib/lang";
import { getUi } from "@/lib/ui";
import { siteConfig } from "@/lib/site";

export default async function NotFound() {
  const lang = await getLang();
  const t = getUi(lang).notFound;

  return (
    <main id="contenido" className="not-found">
      <div className="container not-found-inner">
        <span className="not-found-code">404</span>
        <h1>{t.title}</h1>
        <p>{t.description}</p>
        <div className="not-found-actions">
          <Link className="button" href="/">
            <ArrowLeft aria-hidden="true" />
            {t.home}
          </Link>
          <a className="button button-ghost" href={`mailto:${siteConfig.email}`}>
            <Mail aria-hidden="true" />
            {t.email}
          </a>
        </div>
      </div>
    </main>
  );
}
