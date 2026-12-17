import { readFile, mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "output");
const APPS = path.join(OUT, "applications");
const profile = JSON.parse(await readFile(path.join(__dirname, "profile.json"), "utf8"));

const TIMEOUT = 20000;

/* ------------------------------ helpers ------------------------------ */

function fetchWithTimeout(url, opts = {}) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT);
  return fetch(url, {
    ...opts,
    signal: ctrl.signal,
    headers: { "User-Agent": "german-job-hunter/1.0", ...(opts.headers || {}) },
  }).finally(() => clearTimeout(t));
}

async function getJson(url) {
  const res = await fetchWithTimeout(url);
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.json();
}

async function getText(url) {
  const res = await fetchWithTimeout(url);
  if (!res.ok) throw new Error(`${url} -> ${res.status}`);
  return res.text();
}

const ENTITIES = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: " ",
  "#39": "'",
  "#x27": "'",
  "#x2F": "/",
};

function decodeEntities(s) {
  return s.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (m, e) => {
    if (ENTITIES[e] != null) return ENTITIES[e];
    if (e[0] === "#") {
      const code = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      if (Number.isFinite(code)) return String.fromCodePoint(code);
    }
    return m;
  });
}

function stripHtml(html = "") {
  return decodeEntities(
    String(html)
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " "),
  ).trim();
}

function slugify(s) {
  return String(s)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 70);
}

function csvCell(v) {
  const s = String(v ?? "");
  return `"${s.replace(/"/g, '""')}"`;
}

function detectLang(text) {
  const t = ` ${String(text).toLowerCase()} `;
  const es = (t.match(/\b(de|y|para|con|desarrollador|experiencia|buscamos|empresa|equipo|remoto)\b/g) || []).length;
  const en = (t.match(/\b(the|and|with|experience|developer|we|you|team|remote|requirements)\b/g) || []).length;
  return es > en ? "es" : "en";
}

function findEmail(text) {
  const emails = (String(text).match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || []).map((e) => e.toLowerCase());
  const blocked = /(noreply|no-reply|donotreply|privacy|support|example|sentry|wixpress|@2x)/i;
  return emails.find((e) => !blocked.test(e)) || null;
}

const PAID_RE = /(pay to apply|pay to register|application fee|registration fee|membership fee|paid membership|premium membership|subscription fee|subscription required|requires? a (paid|premium) (account|subscription|membership)|activate your (profile|account) (for|with)|upgrade to (apply|premium|pro)|credit card required|billing required|only paid members|unlock (your )?(profile|application)|costs? \$?\d+ to apply|paid plan to apply|opaccess|op access bundle|subscription required to apply|membership required to apply)/i;
const PAID_DOMAINS = /(upwork\.com|fiverr\.com|freelancer\.com|peopleperhour\.com|guru\.com|flexjobs\.com|virtualvocations\.com|truelancer\.com|workana\.com|weworkremotely\.com|remoteok\.com|remoteok\.io|toptal\.com|arc\.dev|nodesk\.co|opaccess\.[a-z]+)/i;

/* ------------------------------ sources ------------------------------ */

async function fromJobicy() {
  const data = await getJson("https://jobicy.com/api/v2/remote-jobs?count=100");
  const jobs = data.jobs || [];
  return jobs.map((j) => ({
    source: "jobicy",
    sourceId: String(j.id ?? j.url),
    title: j.jobTitle || "",
    company: j.companyName || "",
    url: j.url || "",
    location: j.jobGeo || "Remote",
    remote: true,
    tags: [...(Array.isArray(j.jobIndustry) ? j.jobIndustry : []), ...(Array.isArray(j.jobType) ? j.jobType : []), j.jobLevel || ""].filter(Boolean),
    description: stripHtml(j.jobDescription || j.jobExcerpt || ""),
    postedAt: j.pubDate || "",
    salary: j.salaryMin ? `${j.salaryMin}-${j.salaryMax || ""} ${j.salaryCurrency || ""}`.trim() : "",
  }));
}

async function fromHimalayas() {
  const data = await getJson("https://himalayas.app/jobs/api?limit=100");
  const jobs = data.jobs || [];
  return jobs.map((j) => ({
    source: "himalayas",
    sourceId: String(j.guid ?? j.applicationLink),
    title: j.title || "",
    company: j.companyName || "",
    url: j.applicationLink || j.guid || "",
    location: Array.isArray(j.locationRestrictions) && j.locationRestrictions.length ? j.locationRestrictions.join(", ") : "Remote",
    remote: true,
    tags: [...(Array.isArray(j.categories) ? j.categories : []), j.employmentType || "", j.seniority || ""].filter(Boolean),
    description: stripHtml(j.description || j.excerpt || ""),
    postedAt: j.pubDate || "",
    salary: j.minSalary ? `${j.minSalary}-${j.maxSalary || ""} ${j.currency || ""}`.trim() : "",
  }));
}

async function fromRemotive() {
  const data = await getJson("https://remotive.com/api/remote-jobs?limit=300");
  const jobs = data.jobs || [];
  return jobs.map((j) => ({
    source: "remotive",
    sourceId: String(j.id ?? j.url),
    title: j.title || "",
    company: j.company_name || "",
    url: j.url || "",
    location: j.candidate_required_location || "Remote",
    remote: true,
    tags: Array.isArray(j.tags) ? j.tags : [],
    description: stripHtml(j.description || ""),
    postedAt: j.publication_date || "",
    salary: j.salary || "",
  }));
}

async function fromArbeitnow() {
  const data = await getJson("https://www.arbeitnow.com/api/job-board-api");
  const jobs = data.data || [];
  return jobs.map((j) => ({
    source: "arbeitnow",
    sourceId: String(j.slug ?? j.url),
    title: j.title || "",
    company: j.company_name || "",
    url: j.url || "",
    location: j.location || "Remote",
    remote: Boolean(j.remote),
    tags: Array.isArray(j.tags) ? j.tags : [],
    description: stripHtml(j.description || ""),
    postedAt: j.created_at ? new Date(j.created_at * 1000).toISOString() : "",
    salary: "",
  }));
}

/* ------------------------------ scoring ------------------------------ */

function normalize(job) {
  const title = String(job.title || "").replace(/\s+/g, " ").trim();
  const company = String(job.company || "").replace(/\s+/g, " ").trim();
  return {
    ...job,
    title,
    company,
    text: `${title} ${company} ${(job.tags || []).join(" ")} ${job.description}`.toLowerCase(),
    locationLower: String(job.location || "").toLowerCase(),
  };
}

function scoreJob(job) {
  const title = job.title.toLowerCase();
  const text = job.text;
  const reasons = [];
  let score = 0;

  for (const kw of profile.excludeKeywords) {
    if (text.includes(kw.toLowerCase())) return { score: -1, reasons: [`excluido: ${kw}`], incompatible: true };
  }
  for (const rg of profile.excludedRegions) {
    if (job.locationLower.includes(rg)) {
      return { score: -1, reasons: [`región excluida: ${rg}`], incompatible: true };
    }
  }

  const geoBlock = /\b(us|usa|u\.s\.|united states|north america|canada|europe|emea|asia|india|australia|uk|germany|brazil|philippines)\b/i;
  const geoAllow = /(worldwide|anywhere|global|latam|latin america|americas|south america)/i;
  if (geoBlock.test(job.locationLower) && !geoAllow.test(job.locationLower)) {
    return { score: -1, reasons: [`ubicación restringida: ${job.location}`], incompatible: true };
  }

  const DEV_TITLE =
    /(developer|desarrollador|full[\s-]?stack|front[\s-]?end|back[\s-]?end|react(?:[\s.-]?native)?|node(?:\.js)?|laravel|nestjs|php|mobile|android|software engineer|web engineer)/i;
  if (profile.requireDevTitle && !DEV_TITLE.test(job.title)) {
    return { score: -1, reasons: ["el título no es de desarrollo"], incompatible: true };
  }

  for (const lv of profile.hardExcludeLevels || []) {
    if (title.includes(lv)) {
      return { score: -1, reasons: [`nivel demasiado alto: ${lv.trim()}`], incompatible: true };
    }
  }

  if (profile.excludeSeniorTitles) {
    for (const p of profile.seniority.penalize) {
      if (title.includes(p)) {
        return { score: -1, reasons: [`nivel ${p} (buscas mid)`], incompatible: true };
      }
    }
  }

  const roleInTitle = profile.roles.find((r) => title.includes(r));
  const roleInText = roleInTitle || profile.roles.find((r) => text.includes(r));
  if (roleInTitle) {
    score += 38;
    reasons.push(`rol en título: ${roleInTitle}`);
  } else if (roleInText) {
    score += 14;
    reasons.push(`rol en descripción: ${roleInText}`);
  }

  let stackHits = 0;
  for (const s of profile.stack) {
    if (title.includes(s)) {
      stackHits += 1;
      score += 6;
    } else if ((job.tags || []).join(" ").toLowerCase().includes(s)) {
      stackHits += 1;
      score += 4;
    } else if (text.includes(s)) {
      stackHits += 1;
      score += 2;
    }
  }
  if (stackHits) reasons.push(`${stackHits} tecnologías del stack`);
  score += Math.min(stackHits * 3, 12);

  for (const p of profile.seniority.penalize) {
    if (title.includes(p)) {
      score -= 18;
      reasons.push(`nivel alto: ${p}`);
      break;
    }
  }
  for (const r of profile.seniority.reward) {
    if (title.includes(r) || text.includes(r)) {
      score += 10;
      reasons.push(`nivel objetivo: ${r}`);
      break;
    }
  }

  if (job.remote) {
    score += 8;
  } else if (profile.remoteOnly) {
    score -= 25;
    reasons.push("no remoto");
  }

  if (profile.preferredRegions.some((r) => job.locationLower.includes(r) || text.includes(r))) {
    score += 6;
    reasons.push("región preferida");
  }

  const rankedScore = Math.max(0, Math.min(100, score));
  return { score: rankedScore, reasons, incompatible: false };
}

/* ------------------------------ writing ------------------------------ */

function coverLetter(job, lang) {
  const c = profile.candidate;
  const cv = lang === "es" ? c.links.cv_es : c.links.cv_en;
  const skills =
    "React, Next.js, TypeScript, Laravel, NestJS, Node.js, React Native and Firebase";
  if (lang === "es") {
    return `Asunto: Postulación — ${job.title} — German Chura

Hola equipo de ${job.company || "la empresa"}:

Me interesa postular al puesto de **${job.title}**. Soy German Oliver Chura Condori, desarrollador full stack (egresado de Ingeniería de Sistemas) con más de 2 años de experiencia construyendo productos web y móviles.

Trabajo con ${skills}. Construí un marketplace (En Camino), lideré Perdido (app Android con 1K+ descargas y Top 30 en la Huawei Developer Competition LatAm) y obtuve el 2.º lugar en Hack Aru 2025 con Wawa Aru.

Estoy disponible para trabajo remoto (LatAm/mundial) y me comunico con soltura en inglés.

- Portafolio: ${c.links.portfolio}
- CV: ${cv}
- GitHub: ${c.links.github}
- LinkedIn: ${c.links.linkedin}

Quedo atento a cualquier detalle adicional.

Saludos cordiales,
${c.name}
${c.email} · ${c.phone}
`;
  }
  return `Subject: Application — ${job.title} — German Chura

Hi ${job.company || "team"},

I'd like to apply for the **${job.title}** position. I'm German Oliver Chura Condori, a full stack developer (Systems Engineering graduate) with 2+ years of experience building web and mobile products.

I work with ${skills}. I built a marketplace (En Camino), led Perdido (an Android app with 1K+ downloads and Top 30 at the Huawei Developer Competition LatAm), and got 2nd place at Hack Aru 2025 with Wawa Aru.

I'm available for remote work (LatAm/worldwide) and communicate fluently in English.

- Portfolio: ${c.links.portfolio}
- CV: ${cv}
- GitHub: ${c.links.github}
- LinkedIn: ${c.links.linkedin}

Happy to share any further details.

Best regards,
${c.name}
${c.email} · ${c.phone}
`;
}

/* ------------------------------ main ------------------------------ */

const sources = [
  ["remotive", fromRemotive],
  ["arbeitnow", fromArbeitnow],
  ["jobicy", fromJobicy],
  ["himalayas", fromHimalayas],
];

const all = [];
for (const [name, fn] of sources) {
  try {
    const jobs = await fn();
    console.log(`source ${name}: ${jobs.length} jobs`);
    all.push(...jobs);
  } catch (err) {
    console.warn(`source ${name}: failed (${err.message})`);
  }
}

const seen = new Set();
const scored = [];
for (const raw of all) {
  const job = normalize(raw);
  if (!job.title || !job.url) continue;
  if (PAID_RE.test(`${job.description || ""} ${job.salary || ""} ${job.company || ""}`) || PAID_DOMAINS.test(`${job.url || ""} ${job.company || ""}`)) continue;
  const key = `${slugify(job.company)}|${slugify(job.title)}`;
  if (seen.has(key)) continue;
  seen.add(key);

  const res = scoreJob(job);
  if (res.incompatible || res.score < (profile.minScore ?? 1)) continue;
  scored.push({ ...job, ...res, coverLang: detectLang(job.description), applyEmail: findEmail(job.description) });
}

scored.sort((a, b) => b.score - a.score);
const top = scored.slice(0, profile.topN);
const withLetters = top.slice(0, profile.coverLetters);

await mkdir(APPS, { recursive: true });

for (const job of withLetters) {
  const dir = path.join(APPS, slugify(`${job.company}-${job.title}`) || "job");
  await mkdir(dir, { recursive: true });
  const letter = coverLetter(job, job.coverLang);
  await writeFile(path.join(dir, "cover-letter.md"), letter, "utf8");
  const to = job.applyEmail || "";
  const email = `To: ${to}\n${letter}${to ? `\nAplicar por email: ${to}` : `\nAplicar en: ${job.url}`}`;
  await writeFile(path.join(dir, "email.txt"), email, "utf8");
  job.letterPath = path.relative(__dirname, path.join(dir, "cover-letter.md"));
}

await writeFile(path.join(OUT, "jobs.json"), JSON.stringify(scored, null, 2), "utf8");

const csv = [
  ["score", "title", "company", "location", "source", "remote", "applyEmail", "url", "reasons", "letter"].map(csvCell).join(";"),
  ...top.map((j) =>
    [j.score, j.title, j.company, j.location, j.source, j.remote, j.applyEmail || "", j.url, j.reasons.join("; "), j.letterPath || ""]
      .map(csvCell)
      .join(","),
  ),
].join("\n");
await writeFile(path.join(OUT, "shortlist.csv"), "\uFEFF" + csv, "utf8");

const digest = [
  `# Shortlist de empleos — ${new Date().toISOString().slice(0, 10)}`,
  "",
  `Evaluadas: ${all.length} · Únicas compatibles: ${scored.length} · Mostrando: ${top.length}`,
  "",
  ...top.map(
    (j, i) =>
      `## ${i + 1}. ${j.title} — ${j.company} (${j.score}/100)\n- Ubicación: ${j.location} · Fuente: ${j.source} · Remoto: ${j.remote ? "sí" : "no"}\n- Motivo: ${j.reasons.join("; ")}\n- Aplicar: ${j.applyEmail ? `email ${j.applyEmail}` : j.url}\n- Carta: ${j.letterPath || "—"}\n- Link: ${j.url}\n`,
  ),
].join("\n");
await writeFile(path.join(OUT, "digest.md"), digest, "utf8");

console.log(`\nOK. ${scored.length} compatibles, top ${top.length}.`);
console.log(`Outputs en: ${OUT}`);
console.log("  - digest.md, shortlist.csv, jobs.json, applications/");

if (process.argv.includes("--send")) {
  await trySend(withLetters);
}

async function trySend(jobs) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || user;
  if (!host || !user || !pass) {
    console.log("\n--send: faltan SMTP_HOST/SMTP_USER/SMTP_PASS. No se envió nada.");
    return;
  }
  let nodemailer;
  try {
    nodemailer = (await import("nodemailer")).default;
  } catch {
    console.log("\n--send: instala nodemailer (pnpm add nodemailer) para envío SMTP.");
    return;
  }
  const transport = nodemailer.createTransport({ host, port: Number(process.env.SMTP_PORT || 587), secure: false, auth: { user, pass } });
  let sent = 0;
  for (const job of jobs) {
    if (!job.applyEmail) continue;
    const letter = coverLetter(job, job.coverLang);
    const subject = letter.split("\n")[0].replace(/^(Asunto:|Subject:)\s*/, "");
    const body = letter.split("\n").slice(1).join("\n");
    const cvPath = path.join(__dirname, "..", "public", "cv", job.coverLang === "es" ? "german-chura-cv-es.pdf" : "german-chura-cv-en.pdf");
    await transport.sendMail({ from, to: job.applyEmail, subject, text: body, attachments: [{ filename: path.basename(cvPath), path: cvPath }] });
    console.log(`sent -> ${job.applyEmail} (${job.title})`);
    sent += 1;
    if (sent >= 10) {
      console.log("límite de prueba alcanzado (10).");
      break;
    }
  }
}
