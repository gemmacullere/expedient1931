# Documentació tècnica

## Arquitectura

```
Navegador (GitHub Pages, estàtic)            Supabase (UE)
┌───────────────────────────────┐           ┌──────────────────────────────────────────┐
│ React 19 + TS + Vite + TW v4  │  HTTPS    │ Auth: OTP per correu (alumnat),           │
│ HashRouter (/expedient1931/)  │──────────▶│       contrasenya (professora)            │
│ supabase-js amb clau anon     │           │ PostgREST: només RPC (funcions SQL)       │
│ ExcelJS + JSZip (exportació)  │◀── WS ────│ Realtime: canvis de class_access          │
└───────────────────────────────┘           │ Edge Functions: enviar-codi,              │
                                            │                 gestio-alumnes            │
                                            │ Postgres: esquema public (RLS)            │
                                            │           esquema privat (solucions)      │
                                            └──────────────────────────────────────────┘
```

Principi: **el navegador no és mai font d'autoritat.** Tota la lògica d'avaluació, progressió i control d'accés és al servidor, en funcions `SECURITY DEFINER` amb `search_path = ''` i noms totalment qualificats.

## Estructura de fitxers

```
web/
  src/
    App.tsx                 Rutes (HashRouter). El panell es carrega a part (lazy).
    context/Sessio.tsx      Sessió i rol (verificat amb l'RPC is_admin)
    context/Alumne.tsx      Estat de l'alumne, sondeig cada 15 s i Realtime per al tancament
    lib/api.ts              Embolcall de RPC i Edge Functions amb codis d'error
    lib/errors.ts           Missatges en català per a cada codi d'error
    lib/notes.ts            Càlcul de la qualificació (mateixa regla que el servidor)
    lib/excel/              Importació, validació, exportació, protecció contra injecció
    activitats/             6 tipus d'activitat + embolcall comú (pistes, correcció, reintents)
    components/             Reproductor de missió, fitxa de document, gràfic accessible, UI
    pages/alumne/           Pantalles de l'alumnat
    pages/admin/            Panell de la professora
  scripts/
    descarregar-imatges.mjs Baixa les imatges de Commons al build
    verificar-build.mjs     Falla si dist/ conté secrets, correus o solucions
    generar-mostres.ts      Plantilla i exportació d'exemple amb dades fictícies

backend-privat/ (paquet privat)
  supabase/migrations/      Esquema, seguretat i funcions
  supabase/seed/seed.sql    Continguts i solucions (generat)
  supabase/functions/       Edge Functions
  supabase/admin/           Assignació d'administradora i esborrat de fi de curs
  supabase/tests/           Proves SQL
  contingut/                Font dels continguts (missions, fonts, preguntes)
  scripts/                  Generador del seed i de documentació, execució de proves
  proves-e2e/               Proves de punta a punta al navegador
```

## Model de dades (resum)

| Taula | Contingut |
|---|---|
| `profiles` | Rol de cada compte d'Auth (`admin` / `student`) |
| `classes`, `class_access`, `access_sessions` | Classes A/B/C, interruptor manual, test final i franges programades |
| `students` | Nom, cognoms, correu (minúscules, únic), classe, actiu, primer accés, darrera activitat |
| `missions`, `mission_sections`, `historical_sources`, `activities`, `glossary_terms`, `timeline_events` | Continguts |
| `activity_progress`, `mission_progress`, `source_views`, `notebook_entries` | Progrés de l'alumne |
| `questions` → `question_versions` → `question_options` | Banc de preguntes versionat |
| `quiz_attempts`, `attempt_questions`, `quiz_answers` | Intents, ordre aleatori de preguntes i opcions, respostes |
| `final_exam_settings`, `final_exam_authorizations` | Llindar, publicació de resultats, repeticions autoritzades |
| `admin_audit_log` | Registre d'accions administratives |
| `privat.answer_keys`, `privat.activity_solutions`, `privat.otp_requests` | **Solucions i control d'enviaments (no exposats a l'API)** |

Estats de missió: `bloquejada → disponible → activitats_completades → superada`. Estats d'intent: `en_curs`, `superat`, `no_superat`, `anullat`.

## Regles clau implementades al servidor

- **Accés:** una classe és oberta si `class_access.enabled` o hi ha una franja activa. Cada RPC de l'alumne crida `privat.require_student(true)`, que comprova sessió, alumne actiu i classe oberta (`ACCES_TANCAT` si no).
- **Progressió:** el test de missió només es pot començar amb les activitats obligatòries completades; superar-lo desbloqueja la missió següent.
- **Aleatorietat:** `create_attempt` desa per a cada intent l'ordre aleatori de preguntes i d'opcions (`attempt_questions.option_order`). Totes les preguntes són les mateixes per a tothom.
- **Represa:** si hi ha un intent `en_curs`, `start_quiz` el retorna en lloc de crear-ne un altre (índex únic parcial + bloqueig consultiu per evitar curses).
- **Correcció:** `submit_attempt` corregeix contra `privat.answer_keys`, calcula la nota, decideix si compta (`counts_for_grade` = primer intent no anul·lat, garantit per un índex únic parcial) i desbloqueja. És idempotent i atòmica (`FOR UPDATE`).
- **Sense filtració de solucions:** `get_attempt` no retorna cap indicador de correcció; `attempt_result` retorna les preguntes fallades amb la resposta triada i el tema de repàs, **mai la correcta**. Per al final, si els resultats no estan publicats, només retorna «lliurat».
- **Activitats:** la resposta i la solució són mapes `{clau: valor}`; els identificadors dels elements estan ofuscats (hash) i barrejats al seed perquè no se'n pugui deduir la solució.
- **Durant un test** no es poden consultar continguts, glossari, quadern ni cronologia (`TEST_EN_CURS`).
- **Versions:** editar una pregunta crea una versió nova; els intents apunten a la versió que es va respondre.

## Edge Functions

- `enviar-codi` (pública): valida el format, crida `svc_otp_precheck` (alumne actiu, vinculat, classe oberta, 1 codi/min i 6/hora per correu) i, si tot és correcte, `signInWithOtp` amb `shouldCreateUser: false`. Respostes genèriques que no revelen si un correu existeix.
- `gestio-alumnes` (JWT): verifica `svc_is_admin` i fa la importació (crea l'usuari d'Auth confirmat i sense contrasenya, o el reutilitza; crea el perfil `student`; desa l'alumne), el canvi de correu (Auth + taula, comprovant duplicats) i l'esborrat confirmat amb el correu. Tot queda auditat.

Les funcions `svc_*` només es poden executar amb el rol `service_role`.

## Interfície

- **Accessibilitat (WCAG 2.2 AA):** contrast mínim 4,5:1 a tots els textos, focus visible, objectius de 44 px, navegació completa amb teclat (alternatives amb botons a l'arrossegament), etiquetes a tots els camps, regions `aria-live` per als resultats, salt al contingut, gràfics amb taula alternativa, opció de moviment reduït i text gran, respecte de `prefers-reduced-motion` i sense sons.
- **Dispositius:** dissenyat per a portàtils i Chromebooks; responsive per a tauletes.
- **Tancament d'accés:** sondeig de `check_access` cada 15 s (30 s si està tancat), en tornar a la pestanya i via Realtime; qualsevol RPC que retorni `ACCES_TANCAT` també tanca la interfície.

## Build i desplegament

`npm run build` = `tsc -b` + `vite build` + `verificar-build.mjs`. El workflow de GitHub Actions executa també `npm test` i `npm run imatges`. El web fa servir camins relatius (`base: "./"`), de manera que funciona sigui quin sigui el nom del repositori; `VITE_BASE` permet forçar un camí absolut.

## Modificar continguts

Els continguts es mantenen a `backend-privat/contingut/*.mjs`. Després de canviar-los:

```bash
cd backend-privat
node scripts/generar-seed.mjs     # valida i regenera seed.sql i web/scripts/imatges.json
node scripts/generar-docs.mjs     # regenera FONTS_HISTORIQUES.md i el banc de preguntes privat
PGHOST=/tmp PGUSER=postgres ./scripts/provar-bd.sh   # proves en un PostgreSQL local
```

Per aplicar continguts nous a un projecte que ja té alumnat, no torneu a executar el seed sencer (fallaria per claus duplicades): editeu les preguntes des del panell (es versionen) o prepareu una migració específica.
