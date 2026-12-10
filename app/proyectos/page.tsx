import type { Metadata } from "next";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { ProjectCard } from "@/components/ProjectCard";
import { SectionHeading } from "@/components/SectionHeading";
import { ArrowUpRight, Mail } from "@/components/icons";
import { getContent } from "@/lib/content";
import { getLang } from "@/lib/lang";
import { getUi } from "@/lib/ui";
import { siteConfig } from "@/lib/site";

export async function generateMetadata(): Promise<Metadata> {
  const lang = await getLang();
  const t = getUi(lang);
  const description = t.projectsPage.description;

  return {
    title: t.projectsPage.projects,
    description,
    alternates: {
      canonical: "/proyectos",
    },
    openGraph: {
      type: "website",
      locale: lang === "en" ? "en_US" : "es_PE",
      url: `${siteConfig.url}/proyectos`,
      siteName: siteConfig.name,
      title: `${t.projectsPage.projects} | ${siteConfig.name}`,
      description,
      images: [
        {
          url: "/og-image.png",
          width: 1200,
          height: 630,
          alt: `${t.projectsPage.projects} | ${siteConfig.name}`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: `${t.projectsPage.projects} | ${siteConfig.name}`,
      description,
      images: ["/og-image.png"],
    },
  };
}

export default async function ProjectsPage() {
  const lang = await getLang();
  const t = getUi(lang);
  const { projects } = getContent(lang);

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        name: `${t.projectsPage.projects} | ${siteConfig.name}`,
        description: t.projectsPage.description,
        url: `${siteConfig.url}/proyectos`,
        inLanguage: lang === "en" ? "en" : "es-PE",
        isPartOf: {
          "@id": `${siteConfig.url}/#website`,
        },
        mainEntity: {
          "@type": "ItemList",
          itemListElement: projects.map((project, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name: project.name,
            url: `${siteConfig.url}/proyectos/${project.slug}`,
          })),
        },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t.projectsPage.home, item: siteConfig.url },
          {
            "@type": "ListItem",
            position: 2,
            name: t.projectsPage.projects,
            item: `${siteConfig.url}/proyectos`,
          },
        ],
      },
    ],
  };

  return (
    <main id="contenido">
      <section className="page-hero">
        <div className="container">
          <nav className="breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">{t.projectsPage.home}</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{t.projectsPage.projects}</span>
          </nav>
          <SectionHeading
            as="h1"
            eyebrow={t.projectsPage.eyebrow}
            title={t.projectsPage.title}
            description={t.projectsPage.description}
            reveal={false}
          />
          <p className="page-hero-meta">
            {projects.length} {t.projectsPage.meta}
          </p>
        </div>
      </section>

      <section className="section page-section">
        <div className="container">
          <div className="project-grid project-grid-all">
            {projects.map((project, index) => (
              <ProjectCard
                key={project.slug}
                project={project}
                headingLevel={2}
                revealDelay={(index % 3) * 90}
                viewLabel={t.projects.view}
                techAria={t.projects.techAria}
                linksAria={t.projects.linksAria}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section page-cta-section">
        <div className="container">
          <div className="page-cta" data-reveal>
            <div>
              <span className="section-eyebrow">
                <span aria-hidden="true" />
                {t.projectsPage.eyebrow}
              </span>
              <h2>{t.projectsPage.ctaTitle}</h2>
              <p>{t.projectsPage.ctaText}</p>
            </div>
            <div className="page-cta-actions">
              <a className="button" href={`mailto:${siteConfig.email}`}>
                <Mail aria-hidden="true" />
                {t.projectsPage.ctaWrite}
              </a>
              <Link className="button button-ghost" href="/#contacto">
                {t.projectsPage.ctaContact}
                <ArrowUpRight aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <JsonLd data={structuredData} />
    </main>
  );
}
