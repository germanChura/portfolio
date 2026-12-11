import Link from "next/link";
import type { CSSProperties } from "react";
import type { Lang } from "@/lib/lang";
import { getContent } from "@/lib/content";
import { getUi } from "@/lib/ui";
import { siteConfig } from "@/lib/site";
import { ArrowUpRight, Github, Linkedin, Mail, MapPin, Youtube } from "./icons";

export function Footer({ lang }: { lang: Lang }) {
  const t = getUi(lang);
  const { projects } = getContent(lang);
  const year = new Date().getFullYear();

  return (
    <footer className="site-footer">
      <div className="container footer-grid">
        <div className="footer-brand" data-reveal>
          <Link href="/" className="brand">
            <span className="brand-mark" aria-hidden="true">
              GC
            </span>
            <span className="brand-copy">
              <strong>German Chura</strong>
              <span>{t.footer.role}</span>
            </span>
          </Link>
          <p>{t.footer.about}</p>
          <div className="footer-social" aria-label={t.footer.socialAria}>
            <a
              href={siteConfig.links.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="LinkedIn"
            >
              <Linkedin aria-hidden="true" />
            </a>
            <a
              href={siteConfig.links.github}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
            >
              <Github aria-hidden="true" />
            </a>
            <a
              href={siteConfig.links.youtube}
              target="_blank"
              rel="noreferrer"
              aria-label="YouTube"
            >
              <Youtube aria-hidden="true" />
            </a>
            <a href={`mailto:${siteConfig.email}`} aria-label="Email">
              <Mail aria-hidden="true" />
            </a>
          </div>
        </div>

        <div
          className="footer-column"
          data-reveal
          style={{ "--reveal-delay": "80ms" } as CSSProperties}
        >
          <h2>{t.footer.nav}</h2>
          {t.nav.slice(0, 4).map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
          <Link href="/proyectos">{t.footer.allProjects}</Link>
        </div>

        <div
          className="footer-column"
          data-reveal
          style={{ "--reveal-delay": "160ms" } as CSSProperties}
        >
          <h2>{t.footer.projects}</h2>
          {projects.slice(0, 4).map((project) => (
            <Link key={project.slug} href={`/proyectos/${project.slug}`}>
              {project.name}
            </Link>
          ))}
        </div>

        <div
          className="footer-column footer-contact"
          data-reveal
          style={{ "--reveal-delay": "240ms" } as CSSProperties}
        >
          <h2>{t.footer.contact}</h2>
          <a href={`mailto:${siteConfig.email}`}>
            <Mail aria-hidden="true" />
            {siteConfig.email}
          </a>
          <span>
            <MapPin aria-hidden="true" />
            {lang === "en" ? "Puno, Peru" : siteConfig.location}
          </span>
          <a
            href={siteConfig.links.linkedin}
            target="_blank"
            rel="noreferrer"
            className="footer-link-arrow"
          >
            LinkedIn
            <ArrowUpRight aria-hidden="true" />
          </a>
        </div>
      </div>

      <div className="container footer-bottom">
        <p>
          © {year} {siteConfig.fullName}. {t.footer.rights}
        </p>
        <p>{t.footer.built}</p>
      </div>
    </footer>
  );
}
