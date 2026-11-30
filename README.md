# EXPEDIENT 1931 · Els secrets de la Segona República

Aplicació web educativa per a **4t d'ESO de l'Institut d'Alpicat** (Ciències socials). L'alumnat fa d'investigador en un arxiu històric i resol sis expedients sobre la Segona República (1931-1936), amb documents reals, activitats interactives, tests de missió i un test final. Durada prevista: uns 300 minuts en 6 sessions.

| Missió | Títol | Durada |
|---|---|---|
| 1 | Un país a punt de canviar (introducció) | 30 min |
| 2 | El dia que va caure la monarquia (monarquia → República) | 45 min |
| 3 | El gran projecte de reformes (bienni reformista) | 50 min |
| 4 | Catalunya recupera l'autogovern (Catalunya republicana) | 50 min |
| 5 | La República dividida (bienni conservador) | 45 min |
| 6 | Els últims mesos abans de la guerra (Front Popular) | 40 min |
| Final | Test final global (30 preguntes) | 40 min |

## Què hi ha en aquest repositori (públic)

```
web/                 Aplicació React + TypeScript + Vite + Tailwind (s'allotja a GitHub Pages)
docs/                Documentació en català
.github/workflows/   Desplegament automàtic a GitHub Pages
```

**Aquest repositori no conté cap solució dels tests, cap dada personal ni cap clau secreta.** Les migracions de la base de dades, les dades inicials amb les solucions, les Edge Functions i els scripts d'administració es lliuren a part, en el paquet privat `backend-privat` (no el pugeu mai a un repositori públic). El build comprova automàticament que el web publicat no conté secrets, correus del centre ni textos de les solucions (`web/scripts/verificar-build.mjs`).

## Documentació

| Document | Per a què serveix |
|---|---|
| [GUIA_SUPABASE.md](docs/GUIA_SUPABASE.md) | Crear i configurar el backend (base de dades, codis per correu, administradora) |
| [GUIA_GITHUB_PAGES.md](docs/GUIA_GITHUB_PAGES.md) | Publicar el web |
| [MANUAL_PROFESSORA.md](docs/MANUAL_PROFESSORA.md) | Ús diari del panell: obrir classes, importar alumnat, seguiment, notes |
| [DOCUMENTACIO_TECNICA.md](docs/DOCUMENTACIO_TECNICA.md) | Arquitectura, model de dades, funcions i decisions |
| [FONTS_HISTORIQUES.md](docs/FONTS_HISTORIQUES.md) | Fitxa de tots els documents d'arxiu i llicències |
| [SEGURETAT_I_PRIVACITAT.md](docs/SEGURETAT_I_PRIVACITAT.md) | Mesures de seguretat, protecció de dades i fi de curs |
| [PLA_DE_PROVES.md](docs/PLA_DE_PROVES.md) | Proves automàtiques, escenaris i resultats |

## Instal·lació pas a pas (resum)

La guia detallada és a [GUIA_SUPABASE.md](docs/GUIA_SUPABASE.md) i [GUIA_GITHUB_PAGES.md](docs/GUIA_GITHUB_PAGES.md). En cap pas cal compartir contrasenyes ni claus secretes amb ningú: les escriu la professora directament als formularis de Supabase i GitHub.

1. Descomprimiu els dos paquets: `expedient1931-web.zip` (públic) i `expedient1931-backend-privat.zip` (privat, guardeu-lo en un lloc segur).
2. Creeu un compte gratuït a [supabase.com](https://supabase.com) amb el correu del centre.
3. Creeu un projecte nou a la **regió de la Unió Europea** (per exemple, *Central EU (Frankfurt)*). La contrasenya de la base de dades la genera Supabase: deseu-la al vostre gestor de contrasenyes.
4. Al **SQL Editor**, executeu per ordre les quatre migracions de `backend-privat/supabase/migrations/`.
5. Executeu `backend-privat/supabase/seed/seed.sql` (continguts, preguntes i solucions, que queden en un esquema privat).
6. A **Authentication → Sign In / Providers**, desactiveu *Allow new users to sign up* i deixeu actiu el proveïdor *Email*.
7. Configureu un **SMTP propi gratuït** (Brevo, o el correu del centre) a *Authentication → Emails → SMTP Settings*. Sense SMTP propi, Supabase no envia correus a l'alumnat.
8. Enganxeu la plantilla del correu del codi (`backend-privat/supabase/plantilles-correu/codi-acces.html`) a la plantilla *Magic Link*.
9. Ajusteu els **límits** a *Authentication → Rate Limits* perquè tota una classe pugui entrar alhora (valors a la guia).
10. Desplegueu les dues **Edge Functions** (`enviar-codi` i `gestio-alumnes`) des del Dashboard o amb la CLI.
11. Definiu el secret `ALLOWED_ORIGIN` de les funcions amb l'adreça del web (per exemple, `https://beprius.github.io`).
12. Creeu el compte de la professora a *Authentication → Users → Add user*, amb la contrasenya que ella mateixa escriu.
13. Executeu `backend-privat/supabase/admin/crear-admin.sql` per assignar-li el rol d'administradora.
14. Copieu l'**URL del projecte** i la **clau anon** (públiques) de *Project Settings → API*.
15. Creeu un repositori **públic** a GitHub anomenat `expedient1931` i pugeu-hi el contingut de `expedient1931-web.zip`.
16. A *Settings → Secrets and variables → Actions → Variables*, creeu `VITE_SUPABASE_URL` i `VITE_SUPABASE_ANON_KEY`.
17. A *Settings → Pages*, trieu *Source: GitHub Actions*.
18. Feu un canvi qualsevol o executeu el workflow manualment: es publicarà a `https://beprius.github.io/expedient1931/`.
19. A *Authentication → URL Configuration*, poseu aquesta adreça com a *Site URL*.
20. Entreu al panell (`…/#/admin/entrar`), importeu l'alumnat amb la plantilla Excel, feu una prova amb un compte de prova i obriu l'accés de la classe quan comenci la sessió.

## Cost

Tot funciona amb **plans gratuïts**: 0 € al mes. Detall i límits a [SEGURETAT_I_PRIVACITAT.md](docs/SEGURETAT_I_PRIVACITAT.md#cost-i-plans-gratuïts). Res no requereix pagament; només caldria pagar si es volgués un repositori privat amb GitHub Pages (GitHub Pro) o evitar la pausa automàtica de Supabase per inactivitat (Supabase Pro). **No s'ha contractat ni activat cap servei de pagament.**

## Desenvolupament local

```bash
cd web
cp .env.example .env.local   # URL i clau anon del projecte (valors públics)
npm install
npm run imatges              # descarrega les imatges d'arxiu de Wikimedia Commons
npm run dev
npm test                     # proves unitàries
npm run build                # build + verificació de seguretat
```

## Llicència i crèdits

Codi: ús educatiu de l'Institut d'Alpicat. Imatges i documents: vegeu les llicències de cada fitxa a [FONTS_HISTORIQUES.md](docs/FONTS_HISTORIQUES.md).
