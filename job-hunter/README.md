# Job Hunter

Pipeline de búsqueda de empleo para el perfil de **German Chura** (Full Stack / Backend / Frontend / Mobile, Mid, remoto LatAm/mundial, ES/EN).

Sin dependencias: usa Node 18+ (`fetch` global).

## Uso

```bash
node job-hunter/run.mjs
```

Salidas en `job-hunter/output/`:
- `digest.md` — top de vacantes con score, motivo y link.
- `shortlist.csv` — tabla para hoja de cálculo / tracker.
- `jobs.json` — todas las vacantes compatibles puntuadas.
- `applications/<empresa-puesto>/cover-letter.md` y `email.txt` — carta y borrador listos para enviar.

## Fuentes

Remotive, RemoteOK, Arbeitnow y We Work Remotely (RSS). Se normalizan, deduplican y puntúan según `profile.json`.

No se usa LinkedIn/Indeed/Glassdoor (ToS + anti-bot).

## Criterios

Edita `profile.json`: roles, stack, seniority (Mid), regiones preferidas/excluidas, keywords excluidas, `topN` y nº de cartas.

## Envío automático por email (opcional)

El script detecta emails de postulación (`applyEmail`) y genera el borrador. Para enviar por SMTP:

```bash
pnpm add nodemailer   # en la raíz o dentro de job-hunter
SMTP_HOST=smtp.gmail.com SMTP_PORT=587 SMTP_USER=... SMTP_PASS=... SMTP_FROM=... node job-hunter/run.mjs --send
```

- Adjunta tu CV (`public/cv/german-chura-cv-*.pdf`) según el idioma de la vacante.
- Límite de prueba: 10 envíos por ejecución.

## Nota sobre "totalmente automático"

El pipeline automatiza descubrimiento, ranking, cartas y borradores, además del envío por email donde la vacante lo permite. **No** envía automáticamente a formularios de ATS (Greenhouse/Lever/Workable/LinkedIn) porque requiere navegador autenticado, suele tener CAPTCHA y puede violar sus Términos de Servicio. Para esos casos usa el link de la vacante y tu carta generada (1 clic).
