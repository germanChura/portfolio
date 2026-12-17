import { writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const roles = [
  { label: "Full Stack Developer", q: "Full Stack Developer" },
  { label: "Full Stack (ES)", q: "Desarrollador Full Stack" },
  { label: "Backend Developer", q: "Backend Developer" },
  { label: "Backend (ES)", q: "Desarrollador Backend" },
  { label: "Frontend Developer", q: "Frontend Developer" },
  { label: "Frontend (ES)", q: "Desarrollador Frontend" },
  { label: "React Developer", q: "React Developer" },
  { label: "Node.js Developer", q: "Node.js Developer" },
  { label: "Laravel Developer", q: "Laravel Developer" },
  { label: "NestJS Developer", q: "NestJS Developer" },
  { label: "React Native Developer", q: "React Native Developer" },
  { label: "Software Engineer", q: "Software Engineer" },
];

const locations = [
  { label: "LatAm", v: "Latin America" },
  { label: "Perú", v: "Peru" },
  { label: "Argentina", v: "Argentina" },
  { label: "México", v: "Mexico" },
  { label: "Colombia", v: "Colombia" },
  { label: "Chile", v: "Chile" },
  { label: "Brasil", v: "Brazil" },
  { label: "Remoto (sin país)", v: "" },
];

const posted = [
  { label: "Última semana", v: "r604800" },
  { label: "Últimas 24 h", v: "r86400" },
  { label: "Cualquier fecha", v: "" },
];

function buildUrl(keywords, location, tpr) {
  const params = new URLSearchParams();
  params.set("keywords", keywords);
  if (location) params.set("location", location);
  params.set("f_WT", "2"); // Remote
  params.set("f_E", "3,4"); // Associate + Mid-Senior
  params.set("sortBy", "DD"); // Most recent
  if (tpr) params.set("f_TPR", tpr);
  return `https://www.linkedin.com/jobs/search/?${params.toString()}`;
}

const esc = (v) => `"${String(v).replace(/"/g, '""')}"`;
const rows = [];
for (const role of roles) {
  for (const loc of locations) {
    for (const p of posted) {
      rows.push({
        categoria: role.label,
        keywords: role.q,
        ubicacion: loc.label,
        publicacion: p.label,
        nivel: "Associate + Mid-Senior",
        remoto: "Sí",
        url: buildUrl(role.q, loc.v, p.v),
      });
    }
  }
}

const header = ["categoria", "keywords", "ubicacion", "publicacion", "nivel", "remoto", "url"];
const csv = [
  header.map(esc).join(";"),
  ...rows.map((r) => header.map((h) => esc(r[h])).join(";")),
].join("\n");

const out = path.join(__dirname, "linkedin_searches.csv");
await writeFile(out, "\uFEFF" + csv, "utf8");
console.log(`OK ${rows.length} búsquedas LinkedIn -> ${out}`);
