import Image from "next/image";
import Link from "next/link";
import type { CSSProperties } from "react";
import { ContactForm } from "@/components/ContactForm";
import { CvModal } from "@/components/CvModal";
import { HoloCore } from "@/components/HoloCore";
import { ProjectCard } from "@/components/ProjectCard";
import { SectionHeading } from "@/components/SectionHeading";
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Calendar,
  Check,
  Code,
  Download,
  Github,
  Globe,
  GraduationCap,
  Linkedin,
  Mail,
  MapPin,
  Quote,
  Youtube,
  skillIcons,
} from "@/components/icons";
import { getContent } from "@/lib/content";
import { getLang } from "@/lib/lang";
import { getUi } from "@/lib/ui";
import { siteConfig } from "@/lib/site";

const techStack = [
  { name: "React", icon: "react" },
  { name: "Next.js", icon: "nextdotjs" },
  { name: "TypeScript", icon: "typescript" },
  { name: "Laravel", icon: "laravel" },
  { name: "NestJS", icon: "nestjs" },
  { name: "Node.js", icon: "nodedotjs" },
  { name: "React Native", icon: "react" },
  { name: "Firebase", icon: "firebase" },
  { name: "SQL", icon: "mysql" },
  { name: "Angular", icon: "angular" },
];

const marqueeItems = [...techStack, ...techStack, ...techStack, ...techStack];

export default async function HomePage() {
  const lang = await getLang();
  const t = getUi(lang);
  const c = getContent(lang);
  const location = lang === "en" ? "Puno, Peru" : siteConfig.location;

  return (
    <main id="contenido">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-grid-bg" aria-hidden="true" data-parallax="0.05" />
        <div className="hero-glow hero-glow-one" aria-hidden="true" data-parallax="0.1" />
        <div className="hero-glow hero-glow-two" aria-hidden="true" data-parallax="-0.08" />
        <div className="container hero-grid">
          <div className="hero-copy">
            <span className="availability-pill">
              <span className="availability-dot" aria-hidden="true" />
              {t.hero.availability}
            </span>
            <p className="hero-kicker">{t.hero.kicker}</p>
            <h1 id="hero-title">
              German <span>Chura</span>
            </h1>
            <p className="hero-role">
              {t.hero.role} <span aria-hidden="true">·</span> {location}
            </p>
            <p className="hero-description">{t.hero.description}</p>
            <div className="hero-actions">
              <Link className="button" href="#proyectos">
                {t.hero.ctaProjects}
                <ArrowRight aria-hidden="true" />
              </Link>
              <a className="button button-ghost" href={`mailto:${siteConfig.email}`}>
                <Mail aria-hidden="true" />
                {t.hero.ctaTalk}
              </a>
              <CvModal className="button button-ghost" lang={lang} />
            </div>
            <div className="hero-social" aria-label={t.hero.socialAria}>
              <a
                href={siteConfig.links.linkedin}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
              >
                <Linkedin aria-hidden="true" />
                LinkedIn
              </a>
              <a
                href={siteConfig.links.github}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
              >
                <Github aria-hidden="true" />
                GitHub
              </a>
              <a
                href={siteConfig.links.youtube}
                target="_blank"
                rel="noreferrer"
                aria-label="YouTube"
              >
                <Youtube aria-hidden="true" />
                YouTube
              </a>
              <a
                href={siteConfig.links.perdido}
                target="_blank"
                rel="noreferrer"
                aria-label={t.hero.perdidoApp}
              >
                <Download aria-hidden="true" />
                {t.hero.perdidoApp}
              </a>
            </div>
          </div>

          <div className="hero-visual">
            <div className="portrait-shell">
              <HoloCore className="hero-holo" />
              <div className="portrait-ring" aria-hidden="true" />
              <div className="portrait-frame">
                <Image
                  src="/german-chura.jpg"
                  alt="German Chura"
                  width={460}
                  height={460}
                  priority
                  fetchPriority="high"
                  sizes="(max-width: 768px) 78vw, 420px"
                  className="portrait-image"
                />
                <div className="portrait-gradient" aria-hidden="true" />
                <div className="portrait-tag">
                  <MapPin aria-hidden="true" />
                  {location}
                </div>
              </div>
              <span className="floating-chip chip-react">React</span>
              <span className="floating-chip chip-next">Next.js</span>
              <span className="floating-chip chip-laravel">Laravel</span>
              <span className="floating-chip chip-nest">NestJS</span>
              <span className="floating-chip chip-typescript">TypeScript</span>
              <span className="floating-chip chip-node">Node.js</span>
              <span className="floating-chip chip-firebase">Firebase</span>
              <span className="floating-chip chip-react-native">React Native</span>
            </div>
            <div className="hero-note">
              <Code aria-hidden="true" />
              <div>
                <strong>{t.hero.noteTitle}</strong>
                <span>{t.hero.noteText}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="container">
          <dl className="hero-stats" aria-label={t.hero.statsAria}>
            {c.stats.map((stat, index) => {
              const numeric = /^(\d+)(.*)$/.exec(stat.value);

              return (
                <div
                  key={stat.label}
                  data-reveal
                  style={{ "--reveal-delay": `${index * 90}ms` } as CSSProperties}
                >
                  <dt>{stat.label}</dt>
                  <dd
                    data-count={numeric ? Number(numeric[1]) : undefined}
                    data-suffix={numeric ? numeric[2] : undefined}
                  >
                    {stat.value}
                  </dd>
                </div>
              );
            })}
          </dl>
        </div>
      </section>

      <div className="tech-marquee" aria-label={t.hero.techAria}>
        <div className="tech-marquee-track">
          {marqueeItems.map((tech, index) => (
            <span
              key={`${tech.name}-${index}`}
              aria-hidden={index >= techStack.length ? true : undefined}
            >
              <span
                className="tech-icon"
                style={{ "--tech-icon": `url(/tech/${tech.icon}.svg)` } as CSSProperties}
                aria-hidden="true"
              />
              {tech.name}
              <span className="tech-separator" aria-hidden="true">
                /
              </span>
            </span>
          ))}
        </div>
      </div>

      <section className="section" id="sobre-mi" aria-labelledby="about-title">
        <div className="container about-grid">
          <div>
            <SectionHeading
              eyebrow={t.about.eyebrow}
              title={
                <span id="about-title">
                  {t.about.title.split("\n").map((line, index) => (
                    <span key={index}>
                      {index > 0 ? <br /> : null}
                      {line}
                    </span>
                  ))}
                </span>
              }
              description={t.about.description}
            />
            <div className="about-copy" data-reveal style={{ "--reveal-delay": "80ms" } as CSSProperties}>
              <p className="lead">{t.about.lead}</p>
              <p>{t.about.p2}</p>
              <p>{t.about.p3}</p>
            </div>
            <blockquote
              className="about-quote"
              data-reveal
              style={{ "--reveal-delay": "160ms" } as CSSProperties}
            >
              <Quote aria-hidden="true" />
              <p>{t.about.quote}</p>
              <footer>{t.about.quoteFooter}</footer>
            </blockquote>
          </div>

          <div className="values-list">
            {c.values.map((value, index) => (
              <article
                className="value-card"
                key={value.title}
                data-reveal
                style={{ "--reveal-delay": `${index * 90}ms` } as CSSProperties}
              >
                <span className="value-number" aria-hidden="true">
                  0{index + 1}
                </span>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </article>
            ))}
            <article
              className="value-card value-card-accent"
              data-reveal
              style={{ "--reveal-delay": "270ms" } as CSSProperties}
            >
              <span className="value-icon" aria-hidden="true">
                <Briefcase />
              </span>
              <h3>{t.about.current}</h3>
              <p>{t.about.currentText}</p>
              <a href={siteConfig.links.encamino} target="_blank" rel="noreferrer">
                {t.about.currentLink}
                <ArrowUpRight aria-hidden="true" />
              </a>
            </article>
          </div>
        </div>
      </section>

      <section className="section section-alt" id="experiencia" aria-labelledby="experience-title">
        <div className="container">
          <SectionHeading
            eyebrow={t.experience.eyebrow}
            title={<span id="experience-title">{t.experience.title}</span>}
            description={t.experience.description}
          />
          <div className="timeline" data-timeline>
            {c.experience.map((item, index) => (
              <article
                className="timeline-item"
                key={`${item.company}-${item.period}`}
                data-reveal
                style={{ "--reveal-delay": `${index * 70}ms` } as CSSProperties}
              >
                <div className="timeline-marker" aria-hidden="true">
                  <span />
                </div>
                <div className="timeline-card">
                  <div className="timeline-top">
                    <span className="timeline-period">
                      <Calendar aria-hidden="true" />
                      {item.period}
                      {item.current ? <span className="current-badge">{t.experience.current}</span> : null}
                    </span>
                    <span className="timeline-location">{item.location}</span>
                  </div>
                  <h3>{item.role}</h3>
                  <p className="timeline-company">
                    {item.href ? (
                      <a href={item.href} target="_blank" rel="noreferrer">
                        {item.company}
                        <ArrowUpRight aria-hidden="true" />
                      </a>
                    ) : (
                      item.company
                    )}
                  </p>
                  <p className="timeline-description">{item.description}</p>
                  <ul className="tag-list" aria-label={`${t.experience.areasAria} ${item.company}`}>
                    {item.tags.map((tag) => (
                      <li key={tag}>{tag}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="section" id="proyectos" aria-labelledby="projects-title">
        <div className="container">
          <div className="section-heading-row">
            <SectionHeading
              eyebrow={t.projects.eyebrow}
              title={<span id="projects-title">{t.projects.title}</span>}
              description={t.projects.description}
            />
            <Link
              className="text-link projects-all-link"
              href="/proyectos"
              data-reveal
              style={{ "--reveal-delay": "120ms" } as CSSProperties}
            >
              {t.projects.all}
              <ArrowUpRight aria-hidden="true" />
            </Link>
          </div>
          <div className="project-grid">
            {c.projects.map((project, index) => (
              <ProjectCard
                key={project.slug}
                project={project}
                featured={index === 0}
                revealDelay={index * 90}
                viewLabel={t.projects.view}
                techAria={t.projects.techAria}
                linksAria={t.projects.linksAria}
              />
            ))}
          </div>
        </div>
      </section>

      <section className="section section-alt" id="stack" aria-labelledby="stack-title">
        <div className="container">
          <SectionHeading
            eyebrow={t.stack.eyebrow}
            title={<span id="stack-title">{t.stack.title}</span>}
            description={t.stack.description}
          />
          <div className="skills-grid">
            {c.skillGroups.map((group, index) => {
              const Icon = skillIcons[group.icon];
              return (
                <article
                  className="skill-card"
                  key={group.title}
                  data-reveal
                  style={{ "--reveal-delay": `${index * 80}ms` } as CSSProperties}
                >
                  <span className="skill-icon" aria-hidden="true">
                    <Icon />
                  </span>
                  <h3>{group.title}</h3>
                  <p>{group.description}</p>
                  <ul className="tag-list" aria-label={`${t.stack.techAria} ${group.title}`}>
                    {group.items.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </div>
          <div
            className="languages-card"
            data-reveal
            style={{ "--reveal-delay": "80ms" } as CSSProperties}
          >
            <div className="languages-copy">
              <span className="skill-icon" aria-hidden="true">
                <Globe />
              </span>
              <div>
                <h3>{t.stack.languagesTitle}</h3>
                <p>{t.stack.languagesDesc}</p>
              </div>
            </div>
            <ul className="languages-list">
              {c.languages.map((language) => (
                <li key={language.name}>
                  <span>{language.name}</span>
                  <strong>{language.level}</strong>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="section" id="proceso" aria-labelledby="process-title">
        <div className="container">
          <SectionHeading
            eyebrow={t.process.eyebrow}
            title={<span id="process-title">{t.process.title}</span>}
            description={t.process.description}
          />
          <ol className="process-grid">
            {t.process.steps.map((step, index) => (
              <li
                className="process-step"
                key={step.title}
                data-reveal
                style={{ "--reveal-delay": `${index * 80}ms` } as CSSProperties}
              >
                <span className="process-number" aria-hidden="true">
                  0{index + 1}
                </span>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="section" id="formacion" aria-labelledby="education-title">
        <div className="container">
          <SectionHeading
            eyebrow={t.education.eyebrow}
            title={<span id="education-title">{t.education.title}</span>}
            description={t.education.description}
          />
          <div className="education-grid">
            <div className="education-list">
              {c.education.map((item, index) => (
                <article
                  className="education-card"
                  key={item.institution}
                  data-reveal
                  style={{ "--reveal-delay": `${index * 80}ms` } as CSSProperties}
                >
                  <span className="education-icon" aria-hidden="true">
                    <GraduationCap />
                  </span>
                  <div>
                    <span className="education-period">{item.period}</span>
                    <h3>{item.degree}</h3>
                    <p className="education-institution">{item.institution}</p>
                    <p>{item.description}</p>
                    <span className="education-location">
                      <MapPin aria-hidden="true" />
                      {item.location}
                    </span>
                  </div>
                </article>
              ))}
            </div>

            <div
              className="certifications-card"
              data-reveal="right"
              style={{ "--reveal-delay": "120ms" } as CSSProperties}
            >
              <div className="certifications-heading">
                <span className="skill-icon" aria-hidden="true">
                  <Code />
                </span>
                <h3>{t.education.certifications}</h3>
              </div>
              <ul className="certifications-list">
                {c.certifications.map((certification) => (
                  <li key={certification.name}>
                    <span className="certification-check" aria-hidden="true">
                      <Check />
                    </span>
                    <div>
                      <strong>{certification.name}</strong>
                      <span>
                        {certification.issuer} · {certification.year}
                      </span>
                    </div>
                    {certification.href ? (
                      <a
                        href={certification.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${t.education.certAria} ${certification.name}`}
                      >
                        <ArrowUpRight aria-hidden="true" />
                      </a>
                    ) : null}
                  </li>
                ))}
              </ul>
              <div className="certifications-note">
                <GraduationCap aria-hidden="true" />
                <p>{t.education.note}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="section contact-section" id="contacto" aria-labelledby="contact-title">
        <div className="container">
          <div className="contact-panel" data-reveal>
            <div className="contact-copy">
              <SectionHeading
                eyebrow={t.contact.eyebrow}
                title={<span id="contact-title">{t.contact.title}</span>}
                description={t.contact.description}
              />
              <a className="contact-email" href={`mailto:${siteConfig.email}`}>
                <span className="contact-email-icon" aria-hidden="true">
                  <Mail />
                </span>
                <span>
                  <small>{t.contact.writeMe}</small>
                  {siteConfig.email}
                </span>
                <ArrowUpRight aria-hidden="true" />
              </a>
              <div className="contact-links">
                <a
                  href={siteConfig.links.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                >
                  <Linkedin aria-hidden="true" />
                  LinkedIn
                </a>
                <a
                  href={siteConfig.links.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                >
                  <Github aria-hidden="true" />
                  GitHub
                </a>
                <a
                  href={siteConfig.links.youtube}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="YouTube"
                >
                  <Youtube aria-hidden="true" />
                  YouTube
                </a>
                <span>
                  <MapPin aria-hidden="true" />
                  {location} · {t.contact.remote}
                </span>
              </div>
            </div>
            <div className="contact-form-wrap">
              <ContactForm lang={lang} />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
