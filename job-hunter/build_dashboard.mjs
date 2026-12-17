import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function parseCsv(text) {
  if (text.charCodeAt(0) === 0xfeff) text = text.slice(1);
  const rows = [];
  let row = [];
  let field = "";
  let inQ = false;
  for (let i = 0; i < text.length; i += 1) {
    const c = text[i];
    if (inQ) {
      if (c === '"') {
        if (text[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          inQ = false;
        }
      } else {
        field += c;
      }
    } else if (c === '"') {
      inQ = true;
    } else if (c === ";") {
      row.push(field);
      field = "";
    } else if (c === "\n") {
      row.push(field);
      field = "";
      if (row.length > 1 || row[0] !== "") rows.push(row);
      row = [];
    } else if (c !== "\r") {
      field += c;
    }
  }
  if (field.length || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows;
}

async function loadCsv(file) {
  const txt = await readFile(path.join(__dirname, file), "utf8");
  const raw = parseCsv(txt);
  const headers = (raw[0] || []).map((h) => h.trim());
  const rows = [];
  for (let i = 1; i < raw.length; i += 1) {
    const r = raw[i];
    if (!r.length || (r.length === 1 && !r[0])) continue;
    const o = {};
    headers.forEach((h, j) => {
      o[h] = r[j] ?? "";
    });
    rows.push(o);
  }
  return rows;
}

const pick = (o, keys) => {
  for (const k of keys) if (o[k] !== undefined) return o[k];
  return "";
};

const normalizeJobs = (rows) =>
  rows.map((o) => ({
    rank: pick(o, ["#", "rank"]),
    title: pick(o, ["Puesto", "title"]),
    company: pick(o, ["Empresa", "company"]),
    location: pick(o, ["Ubicación", "location"]),
    level: pick(o, ["Nivel", "level"]),
    lang: pick(o, ["Idioma", "lang"]),
    currency: pick(o, ["Moneda", "currency"]),
    english: pick(o, ["Inglés requerido", "Inglés", "english"]),
    fit: pick(o, ["Fit", "score", "fit"]),
    posted: pick(o, ["Publicado", "posted"]),
    req: pick(o, ["Requisitos", "requirements", "req"]),
    apply: pick(o, ["Aplicar", "apply", "applyEmail", "applyEmail"]),
    url: pick(o, ["Link", "url"]),
    source: pick(o, ["Fuente", "source", "fuente"]),
    reasons: pick(o, ["Motivos", "reasons"]),
    status: pick(o, ["Estado", "status"]),
    gratis: pick(o, ["Gratis", "gratis"]),
  }));

const COLS_LIST = [
  ["rank", "#", "num"],
  ["title", "Puesto", "title"],
  ["company", "Empresa", "text"],
  ["location", "Ubicación", "loc"],
  ["level", "Nivel", "badge"],
  ["lang", "Idioma", "badge"],
  ["currency", "Moneda", "badge"],
  ["english", "Inglés", "badge"],
  ["fit", "Fit", "score"],
  ["posted", "Publicado", "date"],
  ["req", "Requisitos", "clamp"],
  ["apply", "Aplicar", "apply"],
  ["url", "Link", "link"],
  ["gratis", "Gratis", "ok"],
];

const COLS_ALL = [
  ["rank", "#", "num"],
  ["title", "Puesto", "title"],
  ["company", "Empresa", "text"],
  ["location", "Ubicación", "loc"],
  ["source", "Fuente", "badge"],
  ["level", "Nivel", "badge"],
  ["fit", "Fit", "score"],
  ["posted", "Publicado", "date"],
  ["req", "Requisitos", "clamp"],
  ["apply", "Aplicar", "apply"],
  ["url", "Link", "link"],
  ["reasons", "Motivos", "clamp"],
  ["gratis", "Gratis", "ok"],
];

const COLS_LINKEDIN = [
  ["rank", "#", "num"],
  ["title", "Puesto", "title"],
  ["company", "Empresa", "text"],
  ["location", "Ubicación", "loc"],
  ["posted", "Publicado", "date"],
  ["status", "Estado", "badge"],
  ["req", "Requisitos", "clamp"],
  ["url", "Link", "link"],
  ["gratis", "Gratis", "ok"],
];

const COLS_EXTRA = [
  ["rank", "#", "num"],
  ["title", "Puesto", "title"],
  ["company", "Empresa", "text"],
  ["location", "Ubicación", "loc"],
  ["posted", "Publicado", "date"],
  ["status", "Estado", "badge"],
  ["req", "Requisitos", "clamp"],
  ["url", "Link", "link"],
  ["source", "Fuente", "badge"],
  ["gratis", "Gratis", "ok"],
];

const COLS_SEARCHES = [
  ["categoria", "Categoría", "title"],
  ["keywords", "Keywords", "text"],
  ["ubicacion", "Ubicación", "text"],
  ["publicacion", "Publicación", "text"],
  ["nivel", "Nivel", "badge"],
  ["remoto", "Remoto", "badge"],
  ["url", "Buscar", "link"],
];

const COLS_SHORTLIST = [
  ["score", "Score", "score"],
  ["title", "Puesto", "title"],
  ["company", "Empresa", "text"],
  ["location", "Ubicación", "loc"],
  ["source", "Fuente", "badge"],
  ["remote", "Remoto", "badge"],
  ["apply", "Aplicar", "apply"],
  ["url", "Link", "link"],
  ["reasons", "Motivos", "clamp"],
  ["letter", "Carta", "text"],
];

const filtersFor = (rows, keys) =>
  keys.filter((k) => rows.some((r) => String(r[k] ?? "").trim() !== ""));

const datasets = [];

async function addJobs(file, id, name, note, cols, filterKeys) {
  try {
    const rows = normalizeJobs(await loadCsv(file));
    datasets.push({ id, name, note, cols, rows, filters: filtersFor(rows, filterKeys) });
    return rows.length;
  } catch (e) {
    console.warn(`[skip] ${file}: ${e.message}`);
    return 0;
  }
}

await addJobs("convocatorias_junior_mid.csv", "junior", "Junior / Mid", "Junior/Mid remoto · sin senior · USD/EUR o inglés requerido", COLS_LIST, ["level", "lang", "currency", "english"]);
await addJobs("convocatorias_ingles_usd_eur.csv", "money", "Inglés · USD/EUR", "Junior/Mid remoto en inglés o con pago en USD/EUR", COLS_LIST, ["level", "lang", "currency", "english"]);
await addJobs("convocatorias_fuera_latam_ingles_espanol.csv", "outside", "Fuera de LatAm (ES/EN)", "Remoto fuera de LatAm · solo inglés o español · Junior/Mid/Semi-Senior", COLS_LIST, ["level", "lang", "currency", "english"]);
await addJobs("linkedin_jobs.csv", "linkedin", "LinkedIn (reales)", "Vacantes reales de LinkedIn · Junior/Entry · stack conocido · postulación gratis", COLS_LINKEDIN, ["status"]);
await addJobs("junior_extra.csv", "extra", "Otras Junior", "Vacantes Junior activas fuera de LinkedIn · stack conocido · gratis", COLS_EXTRA, ["status", "source"]);
await addJobs("output/convocatorias.csv", "all", "Todas (mapa)", "Lista amplia de todas las vacantes dev + remotas únicas (sin fuentes de pago)", COLS_ALL, ["level", "source"]);

try {
  const raw = await loadCsv("linkedin_searches.csv");
  const rows = raw.map((o) => ({
    categoria: o.categoria || "",
    keywords: o.keywords || "",
    ubicacion: o.ubicacion || "",
    publicacion: o.publicacion || "",
    nivel: o.nivel || "",
    remoto: o.remoto || "",
    url: o.url || "",
  }));
  datasets.push({ id: "searches", name: "Búsquedas LinkedIn", note: "Búsquedas pre-filtradas de LinkedIn · abrir link para ver y postular gratis", cols: COLS_SEARCHES, rows, filters: [] });
} catch (e) {
  console.warn(`[skip] linkedin_searches.csv: ${e.message}`);
}

try {
  const raw = await loadCsv("output/shortlist.csv");
  const rows = raw.map((o) => ({
    score: o.score || "",
    title: o.title || "",
    company: o.company || "",
    location: o.location || "",
    source: o.source || "",
    remote: o.remote || "",
    apply: o.applyEmail || o.apply || "",
    url: o.url || "",
    reasons: o.reasons || "",
    letter: o.letter || "",
  }));
  datasets.push({ id: "shortlist", name: "Shortlist (cartas)", note: "Shortlist de run.mjs · score y carta generada", cols: COLS_SHORTLIST, rows, filters: filtersFor(rows, ["source"]) });
} catch (e) {
  console.warn(`[skip] output/shortlist.csv: ${e.message}`);
}

const now = new Date().toISOString().slice(0, 10);
const json = JSON.stringify(datasets)
  .replace(/</g, "\\u003c")
  .replace(/\u2028/g, "\\u2028")
  .replace(/\u2029/g, "\\u2029");

const html = `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Vacantes — German Chura</title>
<style>
  :root {
    --bg: #070c18;
    --bg2: #0c1426;
    --panel: #111b33;
    --panel2: #0e172b;
    --border: #223252;
    --text: #e7eefb;
    --muted: #8ea3c2;
    --accent: #5b8fe0;
    --accent2: #a6c8f5;
    --good: #37d39a;
    --bad: #ff7d8a;
    --warn: #f2c464;
    --shadow: 0 18px 50px rgba(0, 0, 0, .35);
  }
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body {
    background: radial-gradient(1200px 700px at 15% -10%, #17284a 0%, var(--bg) 55%) fixed;
    color: var(--text);
    font-family: Inter, "Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif;
    font-size: 14px;
    line-height: 1.45;
    padding: 28px clamp(14px, 3vw, 40px) 60px;
  }
  .wrap { max-width: 1560px; margin: 0 auto; }
  header.top { display: flex; flex-wrap: wrap; gap: 14px 24px; align-items: flex-end; justify-content: space-between; margin-bottom: 18px; }
  h1 { margin: 0 0 6px; font-size: clamp(22px, 3vw, 34px); letter-spacing: -.02em; }
  h1 span { color: var(--accent2); }
  .sub { color: var(--muted); margin: 0; max-width: 780px; }
  .meta { text-align: right; color: var(--muted); font-size: 12.5px; }
  .meta strong { color: var(--good); }
  .tabs {
    position: sticky; top: 0; z-index: 30;
    display: flex; gap: 8px; flex-wrap: wrap;
    padding: 12px 0;
    background: linear-gradient(180deg, rgba(7, 12, 24, .96) 65%, rgba(7, 12, 24, 0));
    backdrop-filter: blur(6px);
  }
  .tab {
    appearance: none; border: 1px solid var(--border); background: rgba(17, 27, 51, .78); color: var(--muted);
    padding: 8px 13px; border-radius: 999px; cursor: pointer; font: inherit; font-size: 13px;
    display: inline-flex; align-items: center; gap: 8px; transition: .15s ease;
  }
  .tab:hover { color: var(--text); border-color: #35518a; }
  .tab.active { color: #fff; background: linear-gradient(135deg, #3f6fc0, #284d92); border-color: #7aa7ee; box-shadow: 0 6px 20px rgba(63, 111, 192, .35); }
  .count { font-size: 11px; padding: 1px 7px; border-radius: 999px; background: rgba(0, 0, 0, .28); color: var(--accent2); }
  .panel {
    background: linear-gradient(180deg, rgba(17, 27, 51, .82), rgba(14, 23, 43, .9));
    border: 1px solid var(--border); border-radius: 16px; box-shadow: var(--shadow);
    overflow: hidden;
  }
  .controls { display: flex; flex-wrap: wrap; gap: 12px; align-items: end; padding: 16px 18px; border-bottom: 1px solid var(--border); }
  .search { flex: 1 1 320px; min-width: 240px; }
  label.fld, label.filter { display: flex; flex-direction: column; gap: 5px; font-size: 11px; text-transform: uppercase; letter-spacing: .07em; color: var(--muted); }
  input[type="search"], select {
    background: var(--bg2); color: var(--text); border: 1px solid var(--border); border-radius: 10px;
    padding: 9px 12px; font: inherit; font-size: 13.5px; outline: none; min-height: 40px;
  }
  input[type="search"]:focus, select:focus { border-color: var(--accent); box-shadow: 0 0 0 3px rgba(91, 143, 224, .18); }
  select { min-width: 130px; }
  .note { padding: 10px 18px; color: var(--muted); font-size: 12.5px; border-bottom: 1px solid var(--border); }
  .countline { padding: 10px 18px; color: var(--muted); font-size: 12.5px; display: flex; justify-content: space-between; gap: 10px; flex-wrap: wrap; }
  .table-wrap { overflow: auto; max-height: 72vh; border-top: 1px solid var(--border); }
  table { border-collapse: separate; border-spacing: 0; width: 100%; min-width: 1180px; }
  thead th {
    position: sticky; top: 0; z-index: 5;
    background: #101c36; color: #b9cdf0; text-align: left; font-size: 11px; letter-spacing: .08em; text-transform: uppercase;
    padding: 11px 12px; border-bottom: 1px solid #2a3c62; white-space: nowrap;
  }
  tbody td { padding: 10px 12px; border-bottom: 1px solid rgba(34, 50, 82, .65); vertical-align: top; }
  tbody tr:nth-child(odd) { background: rgba(255, 255, 255, .012); }
  tbody tr:hover { background: rgba(91, 143, 224, .08); }
  .job-title { font-weight: 650; color: #f2f6ff; }
  .muted { color: var(--muted); }
  .nowrap { white-space: nowrap; }
  .badge { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 11.5px; border: 1px solid var(--border); color: var(--muted); white-space: nowrap; }
  .badge.good { color: #8ff0c7; border-color: rgba(55, 211, 154, .35); background: rgba(55, 211, 154, .1); }
  .badge.bad { color: #ffb3bb; border-color: rgba(255, 125, 138, .35); background: rgba(255, 125, 138, .1); }
  .badge.mid { color: #b9d5ff; border-color: rgba(122, 167, 238, .4); background: rgba(91, 143, 224, .12); }
  .badge.neutral { background: rgba(142, 163, 194, .1); }
  .score { display: inline-block; min-width: 40px; text-align: center; padding: 2px 8px; border-radius: 8px; font-weight: 700; font-size: 12px; }
  .score.good { background: rgba(55, 211, 154, .18); color: #8ff0c7; }
  .score.mid { background: rgba(91, 143, 224, .18); color: #b9d5ff; }
  .score.low { background: rgba(142, 163, 194, .12); color: var(--muted); }
  .clamp { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; max-width: 430px; color: #c6d4ea; }
  .loc { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; max-width: 220px; color: #c6d4ea; }
  .btn-link {
    display: inline-block; padding: 5px 10px; border-radius: 8px; text-decoration: none; font-size: 12.5px; font-weight: 600;
    color: #dbe8ff; background: rgba(91, 143, 224, .16); border: 1px solid rgba(122, 167, 238, .35); white-space: nowrap;
  }
  .btn-link:hover { background: rgba(91, 143, 224, .32); }
  .more-row { padding: 14px 18px; text-align: center; }
  .more-btn {
    appearance: none; border: 1px solid #547fc4; background: linear-gradient(135deg, #3f6fc0, #284d92); color: #fff;
    padding: 9px 18px; border-radius: 10px; cursor: pointer; font: inherit; font-weight: 600;
  }
  .more-btn:hover { filter: brightness(1.08); }
  .empty { padding: 34px 18px; text-align: center; color: var(--muted); }
  footer { color: var(--muted); font-size: 12px; text-align: center; margin-top: 22px; }
  @media (max-width: 720px) {
    .meta { text-align: left; }
    .table-wrap { max-height: 68vh; }
    .clamp { max-width: 280px; }
  }
</style>
</head>
<body>
<div class="wrap">
  <header class="top">
    <div>
      <h1>Vacantes para <span>German Chura</span></h1>
      <p class="sub">Tablero de opciones recolectadas y filtradas: solo postulación gratuita · Junior/Mid · remoto · stack React/Next/TS/Node/Laravel/Angular/React Native/SQL.</p>
    </div>
    <div class="meta">
      Generado: <strong>${now}</strong><br>
      <span id="grandTotal"></span> vacantes en tablas · fuentes de pago excluidas (WWR, RemoteOK, PeoplePerHour, Toptal, Arc, NoDesk, opAccess)
    </div>
  </header>

  <nav class="tabs" id="tabs"></nav>

  <section class="panel">
    <div class="controls">
      <label class="fld search">
        <span>Buscar</span>
        <input id="q" type="search" placeholder="Puesto, empresa, tecnología, ubicación…" autocomplete="off">
      </label>
      <div id="filters" style="display:flex; flex-wrap:wrap; gap:12px; align-items:end;"></div>
    </div>
    <div class="note" id="note"></div>
    <div class="countline"><span id="count"></span><span id="hint"></span></div>
    <div class="table-wrap">
      <table>
        <thead id="thead"></thead>
        <tbody id="tbody"></tbody>
      </table>
      <div class="empty" id="empty" style="display:none;">Sin resultados con esos filtros.</div>
    </div>
    <div class="more-row"><button class="more-btn" id="more" type="button" style="display:none;">Mostrar más (+300)</button></div>
  </section>

  <footer>Datos generados desde job-hunter/*.csv · clic en “Abrir ↗” para ir a la vacante · se abre en pestaña nueva</footer>
</div>

<script>
const DATA = ${json};
const KEY_LABELS = { level: "Nivel", lang: "Idioma", currency: "Moneda", english: "Inglés", status: "Estado", source: "Fuente" };
const state = { tab: 0, q: "", filters: {}, shown: 150, filtered: [] };

const tabsEl = document.getElementById("tabs");
const filtersEl = document.getElementById("filters");
const noteEl = document.getElementById("note");
const theadEl = document.getElementById("thead");
const tbodyEl = document.getElementById("tbody");
const countEl = document.getElementById("count");
const emptyEl = document.getElementById("empty");
const moreEl = document.getElementById("more");
const qEl = document.getElementById("q");

function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
}
function safeUrl(u) {
  u = String(u || "").trim();
  if (/^(https?:|mailto:)/i.test(u)) return u;
  if (/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(u)) return "mailto:" + u;
  return "";
}
function badgeClass(v) {
  var s = String(v || "").toLowerCase().trim();
  if (s === "activa" || s === "sí" || s === "si" || s === "junior" || s === "en" || s === "remoto" || s === "true" || s === "sí") return "good";
  if (s === "expirada" || s === "senior" || s === "high" || s === "alto") return "bad";
  if (s === "mid" || s === "es" || s === "usd" || s === "eur" || s === "usd/eur") return "mid";
  return "neutral";
}
function cell(row, col) {
  var v = row[col[0]] == null ? "" : row[col[0]];
  var kind = col[2];
  if (kind === "num") return '<span class="muted">' + esc(v) + "</span>";
  if (kind === "title") return '<span class="job-title">' + esc(v || "—") + "</span>";
  if (kind === "badge") return '<span class="badge ' + badgeClass(v) + '">' + esc(v || "—") + "</span>";
  if (kind === "score") {
    var n = parseInt(v, 10);
    var cls = n >= 80 ? "good" : n >= 60 ? "mid" : "low";
    return '<span class="score ' + cls + '">' + esc(v === "" ? "—" : v) + "</span>";
  }
  if (kind === "clamp") return '<span class="clamp" title="' + esc(v) + '">' + esc(v || "—") + "</span>";
  if (kind === "loc") return '<span class="loc" title="' + esc(v) + '">' + esc(v || "—") + "</span>";
  if (kind === "ok") {
    var ok = /^(sí|si|true)$/i.test(String(v).trim());
    return '<span class="badge ' + (ok ? "good" : "neutral") + '">' + esc(v || "—") + "</span>";
  }
  if (kind === "apply") {
    var u = safeUrl(v);
    if (!u) return esc(v || "—");
    var label = u.indexOf("mailto:") === 0 ? v : "Aplicar ↗";
    return '<a class="btn-link" href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(label) + "</a>";
  }
  if (kind === "link") {
    var u2 = safeUrl(v);
    if (!u2) return esc(v || "—");
    return '<a class="btn-link" href="' + esc(u2) + '" target="_blank" rel="noopener">Abrir ↗</a>';
  }
  if (kind === "date") return '<span class="nowrap">' + esc(v || "—") + "</span>";
  return esc(v || "—");
}
function renderTabs() {
  tabsEl.innerHTML = DATA.map(function (d, i) {
    return '<button class="tab' + (i === state.tab ? " active" : "") + '" data-i="' + i + '" type="button">' + esc(d.name) + ' <span class="count">' + d.rows.length + "</span></button>";
  }).join("");
}
function renderFilters() {
  var ds = DATA[state.tab];
  var html = "";
  (ds.filters || []).forEach(function (key) {
    var vals = [];
    ds.rows.forEach(function (r) {
      var v = String(r[key] == null ? "" : r[key]).trim() || "—";
      if (vals.indexOf(v) === -1) vals.push(v);
    });
    vals.sort(function (a, b) { return a.localeCompare(b, "es"); });
    html += '<label class="filter"><span>' + esc(KEY_LABELS[key] || key) + '</span><select data-key="' + esc(key) + '"><option value="">Todos</option>' +
      vals.map(function (v) {
        return '<option value="' + esc(v) + '"' + (state.filters[key] === v ? " selected" : "") + ">" + esc(v) + "</option>";
      }).join("") + "</select></label>";
  });
  filtersEl.innerHTML = html;
}
function matches(row, ds) {
  if (state.q) {
    var tokens = state.q.toLowerCase().split(/\\s+/).filter(Boolean);
    var text = "";
    for (var i = 0; i < ds.cols.length; i += 1) {
      var k = ds.cols[i][0];
      if (k === "url" || k === "apply") continue;
      text += " " + (row[k] == null ? "" : row[k]);
    }
    text = text.toLowerCase();
    for (var t = 0; t < tokens.length; t += 1) if (text.indexOf(tokens[t]) === -1) return false;
  }
  for (var key in state.filters) {
    var val = state.filters[key];
    if (!val) continue;
    var raw = String(row[key] == null ? "" : row[key]).trim() || "—";
    if (raw !== val) return false;
  }
  return true;
}
function renderTable() {
  var ds = DATA[state.tab];
  theadEl.innerHTML = "<tr>" + ds.cols.map(function (c) { return "<th>" + esc(c[1]) + "</th>"; }).join("") + "</tr>";
  var filtered = ds.rows.filter(function (r) { return matches(r, ds); });
  state.filtered = filtered;
  var slice = filtered.slice(0, state.shown);
  tbodyEl.innerHTML = slice.map(function (r) {
    return "<tr>" + ds.cols.map(function (c) { return "<td>" + cell(r, c) + "</td>"; }).join("") + "</tr>";
  }).join("");
  countEl.textContent = "Mostrando " + slice.length + " de " + filtered.length + " (total " + ds.rows.length + ")";
  emptyEl.style.display = filtered.length ? "none" : "block";
  moreEl.style.display = filtered.length > slice.length ? "inline-block" : "none";
}
function renderAll() {
  var ds = DATA[state.tab];
  renderTabs();
  noteEl.textContent = ds.note || "";
  renderFilters();
  renderTable();
}
tabsEl.addEventListener("click", function (e) {
  var btn = e.target.closest("button[data-i]");
  if (!btn) return;
  state.tab = Number(btn.getAttribute("data-i"));
  state.filters = {};
  state.shown = 150;
  renderAll();
});
filtersEl.addEventListener("change", function (e) {
  var sel = e.target;
  if (!sel || sel.tagName !== "SELECT") return;
  var key = sel.getAttribute("data-key");
  state.filters[key] = sel.value;
  state.shown = 150;
  renderTable();
});
qEl.addEventListener("input", function () {
  state.q = qEl.value.trim();
  state.shown = 150;
  renderTable();
});
moreEl.addEventListener("click", function () {
  state.shown += 300;
  renderTable();
});
document.getElementById("grandTotal").textContent = DATA.reduce(function (n, d) { return n + d.rows.length; }, 0);
renderAll();
</script>
</body>
</html>
`;

const out = path.join(__dirname, "vacantes.html");
await writeFile(out, html, "utf8");
console.log(`OK ${datasets.length} tablas, ${datasets.reduce((n, d) => n + d.rows.length, 0)} filas -> ${out}`);
