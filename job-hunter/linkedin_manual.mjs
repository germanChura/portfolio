import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const rows = [
  // ---- Activas / recientes (solo Junior/Entry, stack conocido, gratis) ----
  { title: "Ingeniero de software júnior", company: "Fixr·OS", location: "España (Remoto)", posted: "18 hours ago", status: "Activa", req: "Next.js 16, React, TypeScript, Tailwind, Radix, PostgreSQL/Prisma, TanStack, Zod, React Native/Expo, Stripe, Vitest/Playwright. Junior, español.", url: "https://es.linkedin.com/jobs/view/ingeniero-de-software-j%C3%BAnior-at-fixr%C2%B7os-4458181786" },
  { title: "Junior Frontend Developer", company: "Brandworkz", location: "London, UK (remote-first)", posted: "3 days ago", status: "Activa", req: "Entry level; React, MUI, REST APIs, JavaScript, HTML, CSS, Git; inglés.", url: "https://uk.linkedin.com/jobs/view/junior-frontend-developer-at-brandworkz-4432646312" },
  { title: "Junior React Developer - Remote Work | REF#309805", company: "BairesDev", location: "Lima, Perú / Latin America", posted: "1 day ago", status: "Activa", req: "React, JavaScript, Git, inglés; 100% remoto.", url: "https://pe.linkedin.com/jobs/view/junior-react-developer-remote-work-ref%23309805-at-bairesdev-4491712420" },
  { title: "Software Engineer | $50/hr Remote", company: "Crossing Hurdles", location: "Brazil (Remoto)", posted: "5 days ago", status: "Activa", req: "Júnior; TypeScript, CSS3, diseño responsivo; 10-40 h/semana; USD 40-50/hr; inglés.", url: "https://br.linkedin.com/jobs/view/software-engineer-%2450-hr-remote-at-crossing-hurdles-4437995319" },
  { title: "Front-end Engineer Júnior", company: "Avenue", location: "Brazil (Remoto)", posted: "4 days ago", status: "Activa", req: "Júnior; HTML, CSS, JavaScript, React, TypeScript.", url: "https://www.linkedin.com/jobs/view/4247490563" },
  { title: "Junior Software Engineer", company: "Sezzle", location: "Brazil (Remoto)", posted: "6 days ago", status: "Activa", req: "SPA, backend API, SQL; USD 1,500-2,700/mes; inglés.", url: "https://br.linkedin.com/jobs/view/junior-software-engineer-brazil-at-sezzle-4339192557" },
  { title: "Junior Full Stack Developer (AI)", company: "spadework", location: "Canada & US (Remote)", posted: "4 minutes ago", status: "Activa", req: "Entry level; JS moderno, APIs, Git, CI/CD, IA; inglés.", url: "https://www.linkedin.com/jobs/view/junior-full-stack-developer-ai-%E2%80%94-canada-us-remote-at-spadework-4493992818" },
  { title: "Junior Full Stack Developer (Remote) - Entry Level", company: "Apply4U", location: "United Kingdom (Remoto)", posted: "4 weeks ago", status: "Activa", req: "Entry level; HTML, CSS, JavaScript básico; entrenamiento incluido; GBP 32-35k.", url: "https://uk.linkedin.com/jobs/view/junior-full-stack-developer-remote-%E2%80%93-%C2%A335-000-%2B-training-provided-%E2%80%93-entry-level-at-apply4u-apply4u-human-assisted-ai-job-recruitment-platform-4428676823" },

  // ---- Expiradas (referencia) ----
  { title: "Desarrollador de Software Junior - Trabajo Remoto", company: "BairesDev", location: "Latin America", posted: "1 week ago", status: "Expirada", req: "1+ año; Git, inglés; ya no acepta postulaciones.", url: "https://www.linkedin.com/jobs/view/desarrollador-de-software-junior-trabajo-remoto-at-bairesdev-4483233728" },
  { title: "Desenvolvedor(a) Front-end Angular Júnior - REMOTO", company: "Cedro Technologies", location: "Brasil (100% remoto)", posted: "2 months ago", status: "Expirada", req: "Angular, TypeScript, HTML5, CSS3, REST, UX, Git; PJ; piden experiencia previa en corretoras/fintechs de inversión.", url: "https://br.linkedin.com/jobs/view/desenvolvedor-a-front-end-angular-j%C3%BAnior-remoto-at-cedro-technologies-4405470751" },
  { title: "Junior React Developer - Remote Work", company: "INDI Staffing Services", location: "Latin America", posted: "5 months ago", status: "Expirada", req: "1+ año; JavaScript, HTML5, CSS3, ReactJS, Redux, Angular, ES6, inglés.", url: "https://www.linkedin.com/jobs/view/junior-react-developer-remote-work-at-indi-staffing-services-4427008943" },
  { title: "Junior React Developer - Remote Work | REF#283505", company: "BairesDev", location: "Joinville, Brazil / LatAm", posted: "1 year ago", status: "Expirada", req: "React, JavaScript, Git, inglés; 100% remoto.", url: "https://br.linkedin.com/jobs/view/junior-react-developer-remote-work-ref%23283505-at-bairesdev-4192500705" },
];

const extraRows = [
  { title: "Junior Fullstack Developer", company: "Altis", location: "Global Remote", posted: "14 Dec 2026", status: "Activa", req: "Node.js, React.js, TypeScript, SQL, Git/GitHub, REST, JSON; inglés básico; USD 1,500-1,600/mes.", url: "https://talently.tech/en/offer/junior-fullstack-developer-remoto-global", fuente: "Talently" },
  { title: "Desenvolvedor(a) Full Stack Júnior", company: "Medicaidsoft", location: "Brasil (100% remoto)", posted: "12 Dec 2026", status: "Activa", req: "Angular 17, Node.js, TypeScript, Express.js, Laravel, Git, SQL, IA; inglés conversacional; BRL 3,200/mes PJ.", url: "https://www.jobleads.com/br/job/desenvolvedor-a-full-stack-junior--brazil--eedeaef922fac00fa458bd4697e1fd712", fuente: "JobLeads" },
  { title: "Junior Software Engineer (Angular, Node.js) - OP02304", company: "Dev.Pro", location: "Remoto (55+ países, contractor)", posted: "Nov 2026", status: "Activa", req: "1.5+ años; Angular, TypeScript, Node.js, SQLite, unit tests; inglés Upper-Intermediate.", url: "https://www.tealhq.com/job/junior-software-engineer_7ea1a2469a0f280425b9b3bd47437ff75a948", fuente: "TealHQ" },
  { title: "Junior Full Stack Engineer, Merchant Tools", company: "Bask Health", location: "Estados Unidos (Remoto, 5 ubicaciones)", posted: "5 days ago", status: "Activa", req: "Entry level; React, Next.js, Node.js, TypeScript, SQL, HTML/CSS, Git; inglés.", url: "https://builtin.com/job/junior-full-stack-engineer-merchant-tools/13052343", fuente: "Built In" },
  { title: "Junior Full-Stack Developer (TypeScript, Node.js)", company: "Advanced Software Development (ASD Team)", location: "Remoto", posted: "10 Dec 2026", status: "Activa", req: "TS, JS ES6+, Node.js, Express, REST, Zod, MySQL, React básico, Git; 6+ meses; inglés Intermediate; hasta USD 850/mes.", url: "https://jobs.dou.ua/companies/asd-ltd/vacancies/382618/", fuente: "DOU" },
];

const esc = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;

const header = ["rank", "title", "company", "location", "posted", "status", "requirements", "url", "gratis"];
const csv = [
  header.map(esc).join(";"),
  ...rows.map((r, i) => [i + 1, r.title, r.company, r.location, r.posted, r.status, r.req, r.url, "sí"].map(esc).join(";")),
].join("\n");
await writeFile(path.join(__dirname, "linkedin_jobs.csv"), "\uFEFF" + csv, "utf8");

const md = [
  `# Vacantes reales de LinkedIn (indexadas) — ${new Date().toISOString().slice(0, 10)}`,
  "",
  `Total: **${rows.length}** · ${rows.filter((r) => r.status === "Activa").length} activas / recientes, resto expiradas de referencia.`,
  "Filtro: solo **Junior/Entry level**, stack conocido (React/Next/TS/JS/Angular/Node/PHP/Laravel/SQL/RN) y postulación gratuita. Excluidos Java, Python, Kotlin, Ruby, Go, Rust, Swift, C++, WordPress y roles con clearance/ciudadanía US o unpaid.",
  "Ordenadas: activas primero. Link directo a la vacante en LinkedIn.",
  "",
  "| # | Puesto | Empresa | Ubicación | Publicado | Estado | Requisitos | Link | Gratis |",
  "|---|--------|---------|-----------|-----------|--------|------------|------|--------|",
  ...rows.map((r, i) =>
    `| ${i + 1} | ${String(r.title).replace(/\|/g, "\\|")} | ${String(r.company).replace(/\|/g, "\\|")} | ${String(r.location).replace(/\|/g, "\\|")} | ${r.posted} | ${r.status} | ${String(r.req).replace(/\|/g, "\\|")} | ${r.url} | sí |`,
  ),
].join("\n");
await writeFile(path.join(__dirname, "linkedin_jobs.md"), md + "\n", "utf8");

const extraHeader = ["rank", "title", "company", "location", "posted", "status", "requirements", "url", "fuente", "gratis"];
const extraCsv = [
  extraHeader.map(esc).join(";"),
  ...extraRows.map((r, i) => [i + 1, r.title, r.company, r.location, r.posted, r.status, r.req, r.url, r.fuente, "sí"].map(esc).join(";")),
].join("\n");
await writeFile(path.join(__dirname, "junior_extra.csv"), "\uFEFF" + extraCsv, "utf8");

const extraMd = [
  `# Otras vacantes Junior activas (fuera de LinkedIn) — ${new Date().toISOString().slice(0, 10)}`,
  "",
  `Total: **${extraRows.length}** · stack conocido, postulación gratuita, activas/recientes.`,
  "",
  "| # | Puesto | Empresa | Ubicación | Publicado | Requisitos | Link | Fuente | Gratis |",
  "|---|--------|---------|-----------|-----------|------------|------|--------|--------|",
  ...extraRows.map((r, i) =>
    `| ${i + 1} | ${String(r.title).replace(/\|/g, "\\|")} | ${String(r.company).replace(/\|/g, "\\|")} | ${String(r.location).replace(/\|/g, "\\|")} | ${r.posted} | ${String(r.req).replace(/\|/g, "\\|")} | ${r.url} | ${r.fuente} | sí |`,
  ),
].join("\n");
await writeFile(path.join(__dirname, "junior_extra.md"), extraMd + "\n", "utf8");

console.log(`OK ${rows.length} LinkedIn (${rows.filter((r) => r.status === "Activa").length} activas) + ${extraRows.length} extra -> job-hunter/linkedin_jobs.csv, junior_extra.csv`);
