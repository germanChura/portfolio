import { readFile, mkdir, writeFile, rm } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUT = path.join(__dirname, "output");
const profile = JSON.parse(await readFile(path.join(__dirname, "profile.json"), "utf8"));
const TIMEOUT = 20000;

const fetchT = (url, opts = {}) => {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), TIMEOUT);
  return fetch(url, { ...opts, signal: ctrl.signal, headers: { "User-Agent": "german-job-map/1.0", ...(opts.headers || {}) } }).finally(() => clearTimeout(t));
};
const getJson = async (url) => {
  const r = await fetchT(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.json();
};
const getText = async (url) => {
  const r = await fetchT(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return r.text();
};

const ENT = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decode = (s) =>
  s.replace(/&(#x?[0-9a-fA-F]+|[a-zA-Z]+);/g, (m, e) => {
    if (ENT[e] != null) return ENT[e];
    if (e[0] === "#") {
      const c = e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      return Number.isFinite(c) ? String.fromCodePoint(c) : m;
    }
    return m;
  });
const strip = (h = "") =>
  decode(String(h).replace(/<script[\s\S]*?<\/script>/gi, " ").replace(/<style[\s\S]*?<\/style>/gi, " ").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ")).trim();
const slug = (s) => String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 80);
const csv = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
const md = (v) => String(v ?? "").replace(/\|/g, "\\|").replace(/\n+/g, " ").trim();

const DEV = /(developer|desarrollador|programmer|full[\s-]?stack|front[\s-]?end|back[\s-]?end|react(?:[\s.-]?native)?|node(?:\.js)?|laravel|nestjs|php|mobile|android|software engineer|web engineer|engineer)/i;
const HIGH = /(staff|principal|architect|head of|director|vp\b|tech lead|\blead\b)/i;
const SENIOR = /\b(senior|sr\.?)\b/i;
const MID = /(mid|intermediate|semi[\s-]?senior|ssr)\b/i;
const TRAINEE = /(trainee|intern|internship|junior|jr\.?|entry[\s-]?level)/i;
const JUNIOR = /(junior|jr\.?|entry[\s-]?level)/i;
const NON_DEV = /(support|qa\b|sales|customer|recruit|marketing|designer|devops|data engineer|machine learning|\bml\b|networking|security engineer)/i;
const PAID_RE = /(pay to apply|pay to register|application fee|registration fee|membership fee|paid membership|premium membership|subscription fee|subscription required|requires? a (paid|premium) (account|subscription|membership)|activate your (profile|account) (for|with)|upgrade to (apply|premium|pro)|credit card required|billing required|only paid members|unlock (your )?(profile|application)|costs? \$?\d+ to apply|paid plan to apply|opaccess|op access bundle|subscription required to apply|membership required to apply)/i;
const PAID_DOMAINS = /(upwork\.com|fiverr\.com|freelancer\.com|peopleperhour\.com|guru\.com|flexjobs\.com|virtualvocations\.com|truelancer\.com|workana\.com|weworkremotely\.com|remoteok\.com|remoteok\.io|toptal\.com|arc\.dev|nodesk\.co|opaccess\.[a-z]+)/i;
const PAID_SOURCES = /^(RemoteOK|WeWorkRemotely|PeoplePerHour|Toptal|Arc|NoDesk|opAccess)$/i;
const REMOTE = /(remote|worldwide|anywhere|global|distributed)/i;

function isEnglishDesc(text) {
  const t = ` ${String(text || "").toLowerCase()} `;
  if (t.length < 120) return false;
  const en = (t.match(/\b(the|and|with|you|we|your|experience|requirements|team|work|role|will|our|are|to|is|for|in)\b/g) || []).length;
  const es = (t.match(/\b(el|la|los|las|de|que|y|para|con|experiencia|buscamos|desarrollador|requisitos|equipo|trabajo|una|un|por)\b/g) || []).length;
  const de = (t.match(/\b(der|die|das|und|mit|für|sie|wir|erfahrung|kenntnisse|entwicklung|bewerbung|eine|einen|ist)\b/g) || []).length;
  return en >= 6 && en > (es + de) * 1.5;
}

function detectLang(text) {
  const t = ` ${String(text || "").toLowerCase()} `;
  const count = (arr) => arr.reduce((n, w) => n + ((t.match(new RegExp(`\\b${w}\\b`, "g")) || []).length), 0);
  const en = count(["the", "and", "with", "you", "we", "your", "experience", "requirements", "team", "work", "role", "will", "our", "are", "this", "that", "who", "have", "from", "their", "about", "looking", "join", "apply", "must", "should", "you'll", "you're"]);
  const es = count(["que", "buscamos", "desarrollador", "desarrolladora", "requisitos", "equipo", "trabajo", "experiencia", "conocimientos", "empresa", "funciones", "ofrecemos", "puesto", "español", "inglés", "candidato", "incorporar", "descripción", "responsabilidades", "necesitamos", "valoramos", "salario", "remoto", "buscamos", "únete"]);
  const de = count(["und", "mit", "für", "sie", "wir", "erfahrung", "kenntnisse", "entwicklung", "bewerbung", "eine", "einen", "ist", "als", "aufgaben", "profil", "nicht", "oder", "bei", "uns", "werden", "sind", "stellenangebot", "deine", "du"]);
  const it = count(["che", "per", "con", "una", "del", "della", "sono", "candidato", "azienda", "lavoro", "sviluppatore", "esperienza", "requisiti", "offriamo", "ricerchiamo", "posizione", "nostra", "nostro", "cerchiamo", "figura"]);
  const fr = count(["les", "des", "et", "avec", "pour", "vous", "nous", "une", "expérience", "recherche", "poste", "entreprise", "développeur", "développeuse", "êtes", "dans", "sur", "est", "qui", "que", "nos", "votre", "candidat"]);
  const pt = count(["não", "você", "nossa", "nós", "desenvolvedor", "desenvolvedora", "vaga", "estamos", "candidato", "candidata", "empresa", "requisitos", "experiência", "trabalho", "oferecemos", "responsabilidades", "procuramos"]);
  const others = Math.max(de, it, fr, pt);
  if (others > Math.max(en, es) && others >= 3) return "other";
  if (es > en && es >= 3) return "es";
  if (en >= 3) return "en";
  if (/\benglish\b/i.test(t) && !/\b(español|spanish)\b/i.test(t)) return "en";
  if (/\b(español|spanish)\b/i.test(t)) return "es";
  return "other";
}

function outsideLatam(locRaw) {
  const l = String(locRaw || "").toLowerCase();
  return /(europe|emea|\beu\b|spain|españa|uk|united kingdom|ireland|germany|france|italy|netherlands|poland|sweden|switzerland|austria|denmark|norway|finland|czech|greece|romania|ukraine|portugal|worldwide|anywhere|global|united states|\busa\b|\bus\b|canada|australia|asia|japan|korea|singapore|africa)/i.test(l);
}

function postedTs(s) {
  if (!s) return 0;
  const n = Number(s);
  if (Number.isFinite(n) && n > 0) return n < 1e12 ? n * 1000 : n;
  const t = Date.parse(s);
  return Number.isFinite(t) ? t : 0;
}

/* sources */
async function jobicy() {
  const out = [];
  let cursor = null;
  for (let page = 0; page < 20; page += 1) {
    try {
      const url = `https://jobicy.com/api/v2/remote-jobs?count=100${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ""}`;
      const d = await getJson(url);
      const jobs = d.jobs || [];
      if (!jobs.length) break;
      for (const j of jobs) {
        out.push({
          source: "Jobicy",
          id: String(j.id ?? j.url),
          title: j.jobTitle || "",
          company: j.companyName || "",
          url: j.url || "",
          location: j.jobGeo || "Remote",
          remote: true,
          tags: [...(j.jobIndustry || []), ...(j.jobType || []), j.jobLevel || ""].filter(Boolean),
          desc: strip(j.jobDescription || j.jobExcerpt || ""),
          posted: j.pubDate || "",
          salary: j.salaryMin ? `${j.salaryMin}-${j.salaryMax || ""} ${j.salaryCurrency || ""}`.trim() : "",
        });
      }
      if (!d.hasMore || !d.nextCursor) break;
      cursor = d.nextCursor;
    } catch {
      break;
    }
  }
  return out;
}

async function himalayas() {
  const out = [];
  for (let offset = 0; offset < 10000; offset += 20) {
    try {
      const d = await getJson(`https://himalayas.app/jobs/api?limit=20&offset=${offset}`);
      const jobs = d.jobs || [];
      if (!jobs.length) break;
      for (const j of jobs) {
        out.push({
          source: "Himalayas",
          id: String(j.guid ?? j.applicationLink ?? `${j.title}-${offset}`),
          title: j.title || "",
          company: j.companyName || "",
          url: j.applicationLink || j.guid || "",
          location: Array.isArray(j.locationRestrictions) && j.locationRestrictions.length ? j.locationRestrictions.join(", ") : "Remote",
          remote: true,
          tags: [...(j.categories || []), j.employmentType || "", j.seniority || ""].filter(Boolean),
          desc: strip(j.description || j.excerpt || ""),
          posted: j.pubDate || "",
          salary: j.minSalary ? `${j.minSalary}-${j.maxSalary || ""} ${j.currency || ""}`.trim() : "",
        });
      }
    } catch {
      break;
    }
  }
  return out;
}

async function arbeitnow() {
  const out = [];
  for (let page = 1; page <= 8; page += 1) {
    try {
      const d = await getJson(`https://www.arbeitnow.com/api/job-board-api?page=${page}`);
      const jobs = d.data || [];
      if (!jobs.length) break;
      for (const j of jobs) {
        out.push({
          source: "Arbeitnow",
          id: String(j.slug ?? j.url),
          title: j.title || "",
          company: j.company_name || "",
          url: j.url || "",
          location: j.location || "",
          remote: Boolean(j.remote),
          tags: Array.isArray(j.tags) ? j.tags : [],
          desc: strip(j.description || ""),
          posted: j.created_at ? new Date(j.created_at * 1000).toISOString() : "",
          salary: "",
        });
      }
    } catch {
      break;
    }
  }
  return out;
}

async function workingnomads() {
  try {
    const d = await getJson("https://www.workingnomads.com/api/exposed_jobs/");
    return (Array.isArray(d) ? d : []).map((j, i) => ({
      source: "WorkingNomads",
      id: String(j.url ?? `wn-${i}`),
      title: j.title || "",
      company: j.company_name || "",
      url: j.url || "",
      location: j.location || "Remote",
      remote: true,
      tags: Array.isArray(j.tags) ? j.tags : [],
      desc: strip(j.description || ""),
      posted: j.pub_date || "",
      salary: "",
    }));
  } catch {
    return [];
  }
}

async function remotive() {
  try {
    const d = await getJson("https://remotive.com/api/remote-jobs?limit=300");
    return (d.jobs || []).map((j) => ({
      source: "Remotive",
      id: String(j.id ?? j.url),
      title: j.title || "",
      company: j.company_name || "",
      url: j.url || "",
      location: j.candidate_required_location || "Remote",
      remote: true,
      tags: Array.isArray(j.tags) ? j.tags : [],
      desc: strip(j.description || ""),
      posted: j.publication_date || "",
      salary: j.salary || "",
    }));
  } catch {
    return [];
  }
}

/* scoring */
function reqSnippet(desc) {
  const sents = String(desc).split(/(?<=[.!?])\s+/);
  const keys = /(requirement|require|must[\s-]have|experience with|you have|proficien|strong knowledge|buscamos|requisitos|experiencia|conocimientos)/i;
  const picked = sents.filter((s) => keys.test(s)).slice(0, 2).join(" ");
  return (picked || sents.slice(0, 2).join(" ")).slice(0, 240);
}

function fit(job) {
  const title = job.title.toLowerCase();
  const text = `${title} ${job.company} ${job.tags.join(" ")} ${job.desc}`.toLowerCase();
  let score = 0;
  const reasons = [];

  const role = profile.roles.find((r) => title.includes(r));
  if (role) { score += 30; reasons.push(`rol: ${role}`); }
  else if (profile.roles.some((r) => text.includes(r))) { score += 10; reasons.push("rol en descripción"); }

  let hits = 0;
  for (const s of profile.stack) if (text.includes(s)) { hits += 1; score += 3; }
  if (hits) reasons.push(`${hits} tech`);
  score += Math.min(hits * 2, 12);

  if (HIGH.test(title)) { score -= 25; reasons.push("nivel alto"); }
  else if (SENIOR.test(title)) { score -= 10; reasons.push("senior"); }
  else if (MID.test(title)) { score += 12; reasons.push("mid"); }
  if (TRAINEE.test(title)) { score -= 22; reasons.push("trainee/junior"); }

  if (/authorized to work in the (united states|us)|without (company )?sponsorship|must be (legally )?authorized/i.test(text)) {
    score -= 25;
    reasons.push("autorización local");
  }

  const loc = String(job.location || "").toLowerCase();
  const latam = /latam|latin america|south america|americas|argentina|mexico|colombia|chile|peru|brazil|uruguay|paraguay|bolivia|ecuador|venezuela|costa rica|panama|guatemala|honduras|nicaragua|el salvador|dominican|puerto rico/i.test(loc);
  const world = /worldwide|anywhere|global|remote/i.test(loc);
  const country = /\b(us|usa|u\.s\.|united states|canada|sweden|pakistan|singapore|india|uk|united kingdom|germany|poland|portugal|spain|netherlands|france|italy|romania|ukraine|switzerland|ireland|belgium|austria|denmark|norway|finland|czech|greece|turkey|israel|japan|korea|china|indonesia|vietnam|philippines|australia)\b/i.test(loc);
  if (latam) { score += 18; reasons.push("LatAm"); }
  else if (world && !country) { score += 14; reasons.push("mundial"); }
  else if (country) { score -= 32; reasons.push("país específico"); }

  if (job.remote) score += 6;
  const ts = postedTs(job.posted);
  if (ts) {
    const days = (Date.now() - ts) / 86400000;
    if (days <= 7) { score += 10; reasons.push("reciente"); }
    else if (days <= 30) { score += 5; }
  }

  return { score: Math.max(0, Math.min(100, score)), reasons };
}

/* main */
const collectors = [
  ["Jobicy", jobicy],
  ["Himalayas", himalayas],
  ["Arbeitnow", arbeitnow],
  ["Remotive", remotive],
  ["WorkingNomads", workingnomads],
];

const raw = [];
for (const [name, fn] of collectors) {
  try {
    const jobs = await fn();
    console.log(`${name}: ${jobs.length}`);
    raw.push(...jobs);
  } catch (e) {
    console.warn(`${name}: error ${e.message}`);
  }
}

const seen = new Set();
const rows = [];
for (const j of raw) {
  const title = String(j.title || "").replace(/\s+/g, " ").trim();
  const company = String(j.company || "").replace(/\s+/g, " ").trim();
  const url = j.url || "";
  if (!title || !url) continue;
  if (!DEV.test(title)) continue;
  const isRemote = j.remote || REMOTE.test(`${j.location} ${title}`);
  if (!isRemote) continue;
  const key = `${slug(company)}|${slug(title)}`;
  if (seen.has(key)) continue;
  seen.add(key);

  const f = fit({ ...j, title, company });
  const src = `${title} ${company} ${(j.tags || []).join(" ")} ${j.desc}`.toLowerCase();
  const hits = profile.stack.filter((s) => src.includes(s)).length;
  const payText = `${j.salary || ""} ${j.desc || ""}`;
  const usd = /(usd|us\$|\$\s?\d|dollars|paid in usd)/i.test(payText) || /usd|\$/i.test(String(j.salary || ""));
  const eur = /(eur\b|€|euros|paid in eur)/i.test(payText) || /eur|€/i.test(String(j.salary || ""));
  const currency = usd && eur ? "USD/EUR" : usd ? "USD" : eur ? "EUR" : "";
  const applyEmail =
    (String(j.desc).match(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi) || []).find(
      (e) => !/(noreply|no-reply|privacy|support|example)/i.test(e),
    ) || url;
  const paid =
    PAID_SOURCES.test(String(j.source || "")) ||
    PAID_RE.test(`${j.desc} ${j.salary || ""} ${company}`) ||
    PAID_DOMAINS.test(`${url} ${applyEmail} ${company}`);
  if (paid) continue;
  rows.push({
    title,
    company: company || "—",
    location: j.location || "Remote",
    source: j.source,
    remote: isRemote,
    salary: j.salary || "",
    posted: j.posted || "",
    ts: postedTs(j.posted),
    url,
    apply: applyEmail,
    req: reqSnippet(j.desc),
    score: f.score,
    reasons: f.reasons.join(", "),
    usd,
    eur,
    currency,
    english: /\benglish\b/i.test(`${title} ${j.desc}`) || isEnglishDesc(j.desc),
    lang: detectLang(`${title} ${j.desc}`),
    level: HIGH.test(title) ? "high" : MID.test(title) ? "mid" : SENIOR.test(title) ? "senior" : JUNIOR.test(title) ? "junior" : "",
    hits,
  });
}

rows.sort((a, b) => (b.score - a.score) || (b.ts - a.ts));

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT, { recursive: true });

const top = rows.slice(0, 100);
const now = new Date().toISOString().slice(0, 10);

const header = `# Mapa de convocatorias — ${now}

Perfil: **${profile.candidate.name}** — ${profile.candidate.headline}
Preferencias: Mid · remoto LatAm/mundial · ES/EN · stack React/Next/TS/Laravel/NestJS/Node/React Native/Firebase.

- Total recopiladas (dev + remoto, únicas): **${rows.length}**
- Mostrando ranking **top ${top.length}** (fit + recencia).
- Fuentes públicas: Jobicy, Himalayas, Arbeitnow, Remotive, WorkingNomads.
- Excluidas fuentes/paywalls de pago: WeWorkRemotely, RemoteOK, PeoplePerHour, Toptal, Arc, NoDesk, opAccess.
- Nota: LinkedIn/Computrabajo no permiten scraping automatizado (login/anti-bot/ToS); no se incluyen.

> Fit = coincidencia con tu perfil (rol, stack, nivel, región, recencia). Aplicar = email detectado o link.

`;

const table = [
  "| # | Puesto | Empresa | Ubicación | Nivel/Fit | Publicado | Requisitos (resumen) | Aplicar | Link |",
  "|---|--------|---------|-----------|-----------|-----------|----------------------|---------|------|",
  ...top.map((r, i) => {
    const lvl = HIGH.test(r.title) ? "Alto" : SENIOR.test(r.title) ? "Senior" : MID.test(r.title) ? "Mid" : TRAINEE.test(r.title) ? "Trainee" : "—";
    const date = r.ts ? new Date(r.ts).toISOString().slice(0, 10) : (r.posted || "—");
    return `| ${i + 1} | ${md(r.title)} | ${md(r.company)} | ${md(r.location)} | ${lvl} · ${r.score} | ${md(date)} | ${md(r.req || "—")} | ${md(r.apply)} | ${md(r.url)} |`;
  }),
].join("\n");

await writeFile(path.join(OUT, "convocatorias.md"), header + table + "\n", "utf8");

const csvRows = [
  ["rank", "title", "company", "location", "source", "level", "fit", "posted", "requirements", "apply", "url", "reasons", "gratis"].map(csv).join(";"),
  ...rows.map((r, i) =>
    [
      i + 1,
      r.title,
      r.company,
      r.location,
      r.source,
      HIGH.test(r.title) ? "high" : SENIOR.test(r.title) ? "senior" : MID.test(r.title) ? "mid" : "",
      r.score,
      r.ts ? new Date(r.ts).toISOString().slice(0, 10) : r.posted,
      r.req,
      r.apply,
      r.url,
      r.reasons,
      "sí",
    ].map(csv).join(";"),
  ),
].join("\n");
await writeFile(path.join(OUT, "convocatorias.csv"), "\uFEFF" + csvRows, "utf8");

// ---- Filtros: Junior/Mid (sin senior), remoto, stack afín, región LatAm/mundial ----
const baseOk = (r) => {
  if ((SENIOR.test(r.title) && !MID.test(r.title)) || HIGH.test(r.title) || TRAINEE.test(r.title)) return false;
  if (NON_DEV.test(r.title)) return false;
  if (/(manager|head|director|principal|staff|architect|lead)/i.test(r.title)) return false;
  if (/\b(java|python|golang|go|rust|ruby|kotlin|scala)\b/i.test(r.title)) return false;
  if (/\b(iv|v|vi|vii)\b/i.test(r.title)) return false;
  if ((r.hits || 0) < 2) return false;
  const loc = String(r.location || "").toLowerCase();
  const allow = /(worldwide|anywhere|global|remote|latam|latin america|americas|argentina|mexico|colombia|chile|peru|brazil|uruguay|paraguay|bolivia|ecuador|venezuela|costa rica|panama|guatemala|honduras|nicaragua|el salvador|dominican)/i.test(loc);
  const block = /\b(us|usa|u\.s\.|united states|canada|uk|united kingdom|europe|emea|asia|india|australia|germany|poland|portugal|spain|netherlands|france|italy|romania|ukraine|sweden|switzerland|ireland|belgium|austria|denmark|norway|finland|czech|greece|turkey|israel|japan|korea|singapore|china|indonesia|vietnam|philippines|africa|kenya|ghana|nigeria|burkina|syria|syrian|lebanon|iraq|iran|pakistan|bangladesh|nepal|sri lanka|afghanistan)/i.test(loc);
  if (block && !allow) return false;
  return true;
};

const baseEn = (r) => {
  if ((SENIOR.test(r.title) && !MID.test(r.title)) || HIGH.test(r.title) || TRAINEE.test(r.title)) return false;
  if (NON_DEV.test(r.title)) return false;
  if (/(manager|head|director|principal|staff|architect|lead)/i.test(r.title)) return false;
  if (/\b(java|python|golang|go|rust|ruby|kotlin|scala)\b/i.test(r.title)) return false;
  if (/\b(iv|v|vi|vii)\b/i.test(r.title)) return false;
  if ((r.hits || 0) < 1) return false;
  const loc = String(r.location || "").toLowerCase();
  const allow = /(worldwide|anywhere|global|remote|latam|latin america|americas|argentina|mexico|colombia|chile|peru|brazil|uruguay|paraguay|bolivia|ecuador|venezuela|costa rica|panama|guatemala|honduras|nicaragua|el salvador|dominican|europe|emea|\beu\b|uk|united kingdom|spain|portugal|ireland)/i.test(loc);
  const block = /\b(us|usa|u\.s\.|united states|canada|asia|india|australia|germany|poland|france|italy|netherlands|romania|ukraine|sweden|switzerland|belgium|austria|denmark|norway|finland|czech|greece|turkey|israel|japan|korea|singapore|china|indonesia|vietnam|philippines|africa|kenya|ghana|nigeria|burkina|syria|syrian|lebanon|iraq|iran|pakistan|bangladesh|nepal|sri lanka|afghanistan)/i.test(loc);
  if (block && !allow) return false;
  return true;
};

const outsideLatamOk = (r) => {
  if ((SENIOR.test(r.title) && !MID.test(r.title)) || HIGH.test(r.title) || TRAINEE.test(r.title)) return false;
  if (NON_DEV.test(r.title)) return false;
  if (/(manager|head|director|principal|staff|architect|lead)/i.test(r.title)) return false;
  if (/\b(java|python|golang|go|rust|ruby|kotlin|scala)\b/i.test(r.title)) return false;
  if (/\b(iv|v|vi|vii)\b/i.test(r.title)) return false;
  if ((r.hits || 0) < 1) return false;
  if (r.lang !== "en" && r.lang !== "es") return false;
  return outsideLatam(r.location);
};

const sortFn = (a, b) =>
  ((b.usd && b.english ? 1 : 0) - (a.usd && a.english ? 1 : 0)) ||
  ((b.usd || b.eur ? 1 : 0) - (a.usd || a.eur ? 1 : 0)) ||
  ((b.english ? 1 : 0) - (a.english ? 1 : 0)) ||
  b.score - a.score ||
  b.ts - a.ts;

const picks = rows.filter((r) => baseOk(r) && (r.usd || r.eur || r.english)).sort(sortFn);
const money = rows.filter((r) => baseEn(r) && (r.usd || r.eur || r.english)).sort(sortFn);

async function safeWrite(file, content) {
  try {
    await writeFile(file, content, "utf8");
    return file;
  } catch (e) {
    if (["EBUSY", "EPERM", "EACCES"].includes(e.code)) {
      const alt = file.replace(/\.(csv|md)$/i, ".nuevo.$1");
      await writeFile(alt, content, "utf8");
      console.warn(`[locked] ${file} -> ${alt}`);
      return alt;
    }
    throw e;
  }
}

async function writeList(name, list, title) {
  const header = ["#", "Puesto", "Empresa", "Ubicación", "Nivel", "Idioma", "Moneda", "Inglés requerido", "Fit", "Publicado", "Requisitos", "Aplicar", "Link", "Gratis"].map(csv).join(";");
  const csvOut = [
    header,
    ...list.map((r, i) =>
      [
        i + 1,
        r.title,
        r.company,
        r.location,
        r.level || "—",
        r.lang || "—",
        r.currency || (r.usd ? "USD" : r.eur ? "EUR" : "—"),
        r.english ? "sí" : "no",
        r.score,
        r.ts ? new Date(r.ts).toISOString().slice(0, 10) : r.posted,
        r.req,
        r.apply,
        r.url,
        "sí",
      ]
        .map(csv)
        .join(";"),
    ),
  ].join("\n");
  const mdOut = [
    `# ${title} — ${now}`,
    "",
    `Total: **${list.length}** vacantes · 100% remotas · Junior/Mid (sin senior) · stack afín.`,
    "",
    "| # | Puesto | Empresa | Ubicación | Nivel | Idioma | Moneda | Inglés | Fit | Publicado | Requisitos | Aplicar | Link | Gratis |",
    "|---|--------|---------|-----------|-------|--------|--------|--------|-----|-----------|------------|---------|------|--------|",
    ...list.slice(0, 200).map(
      (r, i) =>
        `| ${i + 1} | ${md(r.title)} | ${md(r.company)} | ${md(r.location)} | ${r.level || "—"} | ${r.lang || "—"} | ${r.currency || (r.usd ? "USD" : r.eur ? "EUR" : "—")} | ${r.english ? "sí" : "no"} | ${r.score} | ${md(r.ts ? new Date(r.ts).toISOString().slice(0, 10) : r.posted)} | ${md(r.req || "—")} | ${md(r.apply)} | ${md(r.url)} | sí |`,
    ),
  ].join("\n");
  await safeWrite(path.join(OUT, `${name}.csv`), "\uFEFF" + csvOut);
  await safeWrite(path.join(OUT, `${name}.md`), mdOut + "\n");
  await safeWrite(path.join(__dirname, `${name}.csv`), "\uFEFF" + csvOut);
  await safeWrite(path.join(__dirname, `${name}.md`), mdOut + "\n");
}

await writeList("convocatorias_junior_mid", picks, "Remote Junior/Mid (sin Senior) · USD/EUR o inglés");
await writeList("convocatorias_ingles_usd_eur", money, "Trabajos en inglés · pago en USD/EUR · Junior/Mid remoto");
await writeList("convocatorias_fuera_latam_ingles_espanol", rows.filter(outsideLatamOk).sort(sortFn), "Remoto fuera de LatAm · solo inglés/español · Junior/Mid/Semi-Senior");

console.log(`\nOK. Total únicas dev+remoto: ${rows.length}.`);
console.log(`Junior/Mid (sin senior) + USD/EUR/inglés: ${picks.length} -> job-hunter/convocatorias_junior_mid.csv`);
console.log(`Junior/Mid + pago USD/EUR: ${money.length} -> job-hunter/convocatorias_ingles_usd_eur.csv`);
console.log(`Fuera de LatAm + inglés/español: ${rows.filter(outsideLatamOk).length} -> job-hunter/convocatorias_fuera_latam_ingles_espanol.csv`);
