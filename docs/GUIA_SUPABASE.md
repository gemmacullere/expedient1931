# Guia de configuració de Supabase

Supabase és el servidor de l'aplicació: base de dades, comptes, enviament de codis per correu i funcions de servidor. Aquesta guia es fa **una sola vegada** i dura uns 45 minuts.

> **Regla d'or:** cap contrasenya ni clau secreta s'escriu en un fitxer, en un correu ni en un xat. La contrasenya de la professora i la *service_role key* només s'escriuen als formularis de Supabase. La clau que va al web és la clau **anon/publishable**, que és pública per disseny: la seguretat la garanteixen les polítiques RLS i les funcions del servidor.

Necessiteu el paquet privat `expedient1931-backend-privat.zip` descomprimit.

## 1. Crear el projecte

1. Entreu a [supabase.com](https://supabase.com) i creeu un compte amb el correu del centre (pla **Free**).
2. *New project*:
   - **Name:** `expedient1931`
   - **Database password:** cliqueu *Generate a password* i deseu-la al gestor de contrasenyes del centre. No cal per a l'ús diari.
   - **Region:** una regió de la **Unió Europea**, per exemple *Central EU (Frankfurt)* o *West EU (Paris)*.
3. Espereu un parell de minuts que el projecte estigui a punt.

## 2. Crear la base de dades

Al menú lateral, obriu **SQL Editor** → *New query*. Per a cada fitxer, obriu-lo amb un editor de text, copieu-ne tot el contingut, enganxeu-lo i premeu **Run**. L'ordre és important:

| Ordre | Fitxer (dins de `backend-privat/supabase/`) | Què fa |
|---|---|---|
| 1 | `migrations/20261128000001_esquema.sql` | Taules i classes A, B, C (totes tancades) |
| 2 | `migrations/20261128000002_seguretat_i_alumnat.sql` | Seguretat RLS i funcions de l'alumnat |
| 3 | `migrations/20261128000003_administracio.sql` | Funcions del panell i de servei |
| 4 | `migrations/20261128000004_permisos_taules.sql` | Permisos de les taules per a les funcions i el panell (ha de mostrar tres `true`) |
| 5 | `seed/seed.sql` | Missions, documents, activitats i les 90 preguntes |

Cada execució ha d'acabar amb *Success* (la migració 4 mostra una fila amb tres `true`). Si en falla alguna, no continueu: torneu a provar el mateix fitxer o consulteu la secció de problemes.

Comprovació ràpida (nova consulta):

```sql
select (select count(*) from public.missions) as missions,     -- 6
       (select count(*) from public.questions) as preguntes,   -- 90
       (select count(*) from privat.answer_keys) as solucions; -- 90
```

Les solucions són a l'esquema `privat`, que **no s'exposa a l'API**: ni l'alumnat ni el web hi poden accedir.

> Si teniu la [CLI de Supabase](https://supabase.com/docs/guides/cli), podeu fer el mateix amb `supabase link` i `supabase db push` des de la carpeta `backend-privat`, i després executar el `seed.sql` al SQL Editor.

## 3. Autenticació

### 3.1 Sense registre públic
*Authentication → Sign In / Providers*:
- **Allow new users to sign up:** desactivat. Només existeixen els comptes que crea la importació d'alumnat.
- **Email:** activat. *Confirm email* pot quedar activat (els comptes es creen ja confirmats).
- **Email OTP Expiration:** `600` segons (10 minuts).
- **Email OTP Length:** `6`.

### 3.2 SMTP propi (imprescindible)
El servei de correu integrat de Supabase **només envia a les adreces de l'equip del projecte** i té un límit molt baix, així que l'alumnat no rebria els codis. Cal un SMTP propi. Opcions gratuïtes:

| Opció | Límit gratuït | Comentari |
|---|---|---|
| **Brevo** (brevo.com) | 300 correus/dia | Recomanada. Servidor de la UE. Cal verificar el remitent. |
| Correu del centre (Google Workspace) | Segons la política del Departament | Cal una contrasenya d'aplicació o el relay SMTP; consulteu el coordinador TIC. |
| Resend (resend.com) | 100 correus/dia | Cal un domini verificat. |

Amb Brevo: creeu el compte, afegiu i verifiqueu l'adreça remitent `gemmacullere@insalpicat.cat` a *Senders, domains & dedicated IPs → Senders* (Brevo hi envia un correu de confirmació) i genereu una **clau SMTP** a *SMTP & API*. A Supabase, *Authentication → Emails → SMTP Settings → Enable custom SMTP*, i ompliu:
- Host `smtp-relay.brevo.com`, port `587`.
- Usuari: el *login* SMTP que mostra Brevo (amb la forma `xxxx@smtp-brevo.com`). Contrasenya: la **clau SMTP** (no la clau API). Enganxeu-los directament en aquest formulari, enlloc més.
- Sender email: `gemmacullere@insalpicat.cat`; Sender name: `Expedient 1931`.

> **Important (Brevo):** Supabase envia els correus des de servidors amb IP variables. A Brevo, desactiveu el bloqueig d'IP per a les claus SMTP (*Security → Authorised IPs*, o el perfil → *Security*, opció de bloquejar IP desconegudes) o els correus fallaran amb «Unauthorized IP address».

### 3.3 Plantilla del correu del codi
*Authentication → Emails → Templates → Magic Link*:
- **Subject:** `Codi d'accés a Expedient 1931`
- **Body:** enganxeu el contingut de `supabase/plantilles-correu/codi-acces.html`. La plantilla mostra només el codi (`{{ .Token }}`), sense enllaç.

### 3.4 Límits (Rate Limits)
Tota la classe entra alhora des de la mateixa xarxa del centre, i les sol·licituds de codi surten totes de la funció del servidor. Per això cal pujar els límits per defecte a *Authentication → Rate Limits*:

| Límit | Valor recomanat |
|---|---|
| Rate limit for sending emails | 100 per hora |
| Rate limit for sign-ups and sign-ins | 150 per 5 minuts |
| Rate limit for token verifications | 150 per 5 minuts |

A més, l'aplicació limita cada correu a 1 codi per minut i 6 per hora.

### 3.5 URL del web
*Authentication → URL Configuration → Site URL*: l'adreça de GitHub Pages, per exemple `https://beprius.github.io/expedient1931/`. (Com que s'entra amb codi i no amb enllaç, no cal afegir *Redirect URLs*.)

## 4. Edge Functions

Hi ha dues funcions a `supabase/functions/`. Cada una és un sol fitxer `index.ts`, preparat per desplegar-lo des del Dashboard.

| Funció | Qui la fa servir | Verify JWT |
|---|---|---|
| `enviar-codi` | Pantalla d'entrada (abans d'iniciar sessió). Comprova que el correu és d'un alumne actiu i que la classe està oberta, i demana el codi a Supabase Auth sense crear usuaris. | **Desactivat** |
| `gestio-alumnes` | Panell de la professora: importar alumnat, canviar correus i esborrar alumnes. Comprova al servidor que qui la crida és administradora. | Activat |

**Des del Dashboard:** *Edge Functions → Deploy a new function → Via Editor*. Poseu el nom exacte (`enviar-codi`), enganxeu el contingut de `functions/enviar-codi/index.ts` i despleguu. A la configuració de la funció, desactiveu **Verify JWT** (només per a `enviar-codi`). Repetiu-ho amb `gestio-alumnes` (amb Verify JWT activat).

**Amb la CLI:**
```bash
cd backend-privat
supabase functions deploy enviar-codi --no-verify-jwt
supabase functions deploy gestio-alumnes
```

**Secret de l'origen permès:** *Edge Functions → Secrets → Add new secret*: nom `ALLOWED_ORIGIN`, valor `https://beprius.github.io` (només el domini, sense camí). Les variables `SUPABASE_URL`, `SUPABASE_ANON_KEY` i `SUPABASE_SERVICE_ROLE_KEY` les proporciona Supabase automàticament a les funcions: **no les copieu enlloc**.

## 5. Compte de la professora (administradora)

1. *Authentication → Users → Add user → Create new user*.
   - Email: `gemmacullere@insalpicat.cat` (el mateix que figura a `supabase/admin/crear-admin.sql`). Ha de ser aquest correu del centre, no cap correu personal.
   - Password: l'escriu la mateixa professora en aquest formulari (mínim 12 caràcters; idealment generada pel gestor de contrasenyes).
   - Marqueu **Auto Confirm User**.
2. *SQL Editor*: executeu `supabase/admin/crear-admin.sql`. Ha de mostrar una fila amb `role = admin`.

El rol d'administradora només es pot assignar així, des del servidor. Cap usuari el pot obtenir des del web. Per canviar la contrasenya més endavant: *Authentication → Users →* (usuari) *→ Send password recovery* o *Reset password*.

## 6. Realtime

La migració 2 afegeix la taula `class_access` a la publicació de Realtime perquè, en tancar una classe, l'alumnat connectat ho vegi gairebé a l'instant. Comproveu-ho a *Database → Publications → supabase_realtime*: hi ha d'aparèixer `class_access`. Si no, activeu-la allà. (Encara que Realtime fallés, l'aplicació comprova l'accés cada 15 segons.)

## 7. Claus per al web

*Project Settings → API* (o *API Keys*):
- **Project URL** → serà `VITE_SUPABASE_URL`.
- **anon public** (o *publishable key*) → serà `VITE_SUPABASE_ANON_KEY`.

**No copieu mai la `service_role` (o *secret key*).** Continueu amb [GUIA_GITHUB_PAGES.md](GUIA_GITHUB_PAGES.md).

## 8. Pausa per inactivitat del pla gratuït

Els projectes gratuïts es **pausen després d'una setmana sense activitat** (per exemple, durant les vacances). Les dades no es perden: entreu al Dashboard i premeu *Restore project* uns minuts abans de la sessió. Si es fan servir cada setmana, no es pausen.

## Problemes freqüents

| Símptoma | Causa probable | Solució |
|---|---|---|
| L'alumne diu que no rep el codi | SMTP no configurat, correu brossa o límit d'enviaments | Reviseu 3.2 i 3.4; *Authentication → Logs* mostra els errors d'enviament |
| «No s'ha pogut enviar el codi» i al registre surt «Unauthorized IP address» | Brevo bloqueja les IP de Supabase | Desactiveu el bloqueig d'IP de Brevo (vegeu 3.2) |
| «No s'ha pogut enviar el codi» i al registre surt «sender not valid» o «535» | Remitent no verificat o clau SMTP incorrecta | Verifiqueu el remitent a Brevo i reviseu l'usuari i la clau SMTP |
| «Aquest correu no té accés ara mateix» | Alumne no importat, desactivat o classe tancada | Comproveu-ho al panell (Alumnat i Accés) |
| El panell diu «no té permisos d'administració» | No s'ha executat `crear-admin.sql` | Executeu-lo |
| Error CORS a la consola del navegador | `ALLOWED_ORIGIN` no coincideix amb el domini del web | Corregiu el secret (sense barra final) |
| En importar surt «falten permisos a la base de dades» | No s'ha executat la migració 4 | Executeu `migrations/20261128000004_permisos_taules.sql` i torneu a importar |
| «Function not found» en importar | Funció no desplegada o amb un altre nom | Repetiu el punt 4 |
