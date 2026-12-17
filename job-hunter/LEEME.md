# Job Hunter — índice de archivos

Todos los CSV usan separador **`;`** y BOM UTF-8 (compatibles con Excel en español).

> **Postulación gratuita**: todos los listados excluyen sitios/plataformas que cobran por postular o por “activar el perfil” (Upwork, Freelancer, PeoplePerHour, Guru, FlexJobs, Virtual Vocations, Workana, **WeWorkRemotely, RemoteOK, Toptal, Arc, NoDesk y el bundle opAccess**), además de vacantes cuya descripción exige pago/membresía. Columna `Gratis` = `sí`.

## Archivos principales

| Archivo | Qué contiene |
|---|---|
| `convocatorias_fuera_latam_ingles_espanol.csv` | **Remoto fuera de LatAm** (España/Europa/mundial), idioma **solo inglés o español**, Junior/Mid/Semi-Senior, stack afín. |
| `convocatorias_ingles_usd_eur.csv` | **Trabajos en inglés / pago en USD o EUR**. Junior/Mid (sin senior), 100% remoto, stack afín, ubicación LatAm/Europa/mundial. |
| `convocatorias_junior_mid.csv` | Junior/Mid (sin senior), 100% remoto, con **pago USD/EUR o inglés requerido**. |
| `convocatorias.csv` | Lista amplia: todas las vacantes dev + remotas únicas (1,500+). |
| `vacantes.html` | **Tablero HTML** autocontenido con todas las listas en pestañas, buscador y filtros (funciona offline con doble clic). |
| `linkedin_jobs.csv` | Vacantes **reales de LinkedIn** encontradas (empresa, puesto, link), solo Junior/Entry y stack conocido. |
| `junior_extra.csv` | Otras vacantes **Junior activas** fuera de LinkedIn (JobLeads, Talently, TealHQ, Built In, DOU). |
| `linkedin_searches.csv` | Búsquedas de LinkedIn pre-filtradas (links para abrir y postular). |

## Columnas de `convocatorias_ingles_usd_eur.csv`

`#` · `Puesto` · `Empresa` · `Ubicación` · `Nivel` · `Moneda` (USD/EUR) · `Inglés requerido` (sí/no) · `Fit` (0-100) · `Publicado` · `Requisitos` · `Aplicar` (email o link) · `Link`

## Criterios aplicados en los filtros Junior/Mid

- **100% remoto**.
- **Excluye**: senior, lead, staff, principal, architect, manager, director, niveles IV/V/VI.
- **Excluye** stacks ajenos (Java, Python, Go, Rust, Ruby, Kotlin, Scala) y roles no-dev (support, QA, sales, etc.).
- **Requiere** coincidencia con tu stack (≥2 tecnologías: React, Next, TS, Node, Laravel, NestJS, React Native, Firebase…).
- **Ubicación**: LatAm / mundial / remoto; excluye US/UK/EU/Asia/etc.
- **Moneda**: detectada en el campo de salario o en la descripción (`USD`, `$`, `US$`, `EUR`, `€`, "paid in USD/EUR").

## Scripts

- `node job-hunter/map.mjs` → regenera `convocatorias*.csv/md` (fuentes públicas).
- `node job-hunter/run.mjs` → shortlist + cartas personalizadas (muestra reducida) y envío opcional `--send`.
- `node job-hunter/linkedin.mjs` → regenera `linkedin_searches.csv`.
- `node job-hunter/linkedin_manual.mjs` → regenera `linkedin_jobs.csv` (vacantes reales recolectadas).
- `node job-hunter/build_dashboard.mjs` → regenera `vacantes.html` (tablero con todos los CSV).
