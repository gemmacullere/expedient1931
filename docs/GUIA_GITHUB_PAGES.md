# Guia de publicació a GitHub Pages

El web és estàtic i es publica gratuïtament a GitHub Pages. Cada cop que es puja un canvi a la branca `main`, GitHub Actions executa les proves, descarrega les imatges d'arxiu, compila el web, **verifica que no conté secrets ni solucions** i el publica.

## Per què el repositori és públic

GitHub Pages és gratuït amb repositoris públics (amb un repositori privat cal GitHub Pro, de pagament). El repositori públic **només conté el web**, que no té solucions, dades personals ni claus secretes. El material privat (`backend-privat`) no es puja mai a aquest repositori.

## Passos

1. Creeu un compte a [github.com](https://github.com) (si no en teniu) amb el correu del centre.
2. *New repository*:
   - **Repository name:** `expedient1931` (si en trieu un altre, el web quedarà a `…github.io/<nom>/` i el workflow s'hi adapta sol).
   - **Public**. No afegiu README ni .gitignore.
3. Pugeu el contingut de `expedient1931-web.zip` (les carpetes `web`, `docs`, `.github` i el `README.md`):
   - **Sense eines:** al repositori buit, *uploading an existing file*, arrossegueu-hi tot el contingut descomprimit i premeu *Commit changes*. La carpeta `.github` és oculta en alguns sistemes: assegureu-vos que s'hi puja (si no, creeu el fitxer `.github/workflows/deploy.yml` amb *Add file → Create new file* i enganxeu-ne el contingut).
   - **Amb git:**
     ```bash
     cd expedient1931
     git init && git add . && git commit -m "Primera versió"
     git branch -M main
     git remote add origin https://github.com/beprius/expedient1931.git
     git push -u origin main
     ```
4. *Settings → Secrets and variables → Actions → **Variables** → New repository variable*:
   - `VITE_SUPABASE_URL` = Project URL de Supabase
   - `VITE_SUPABASE_ANON_KEY` = clau anon/publishable

   Són valors públics (acabaran dins del web), per això es desen com a *Variables*. **Mai hi poseu la service_role key.**
5. *Settings → Pages → Build and deployment → Source:* **GitHub Actions**.
6. *Actions → Desplega a GitHub Pages → Run workflow* (o feu qualsevol canvi a `main`).
7. Quan acabi (2-3 minuts, marca verda), el web és a `https://beprius.github.io/expedient1931/`.
8. Torneu a Supabase i:
   - poseu aquesta adreça a *Authentication → URL Configuration → Site URL*;
   - poseu `https://beprius.github.io` al secret `ALLOWED_ORIGIN` de les Edge Functions.

## Adreces útils

- Alumnat: `https://beprius.github.io/expedient1931/`
- Panell de la professora: `https://beprius.github.io/expedient1931/#/admin/entrar`

## Si el workflow falla

| Pas que falla | Causa probable |
|---|---|
| `npm test` | S'ha modificat codi i alguna prova ja no passa: obriu el registre per veure quina. |
| `npm run imatges` | Wikimedia Commons no respon. No atura el build: l'aplicació mostrarà l'enllaç a l'original. Torneu-lo a executar més tard. |
| `npm run build` amb «VERIFICACIÓ DEL BUILD: ERRORS» | S'ha introduït al web alguna cosa que no hi pot ser (una clau secreta, un correu del centre, text de solucions). El missatge indica el fitxer. |
| Deploy | Pages no està configurat amb *Source: GitHub Actions*. |

**El web surt en blanc** i la consola (F12) diu `main.tsx 404`: Pages està publicant el codi font d'una branca. Poseu *Settings → Pages → Source:* **GitHub Actions** i torneu a executar el workflow. Si a la pestanya *Actions* no hi apareix «Desplega a GitHub Pages», la carpeta `.github/workflows/` no s'ha pujat (la interfície web de GitHub a vegades omet les carpetes que comencen per punt): pugeu-la amb *Add file → Create new file* amb el nom `.github/workflows/deploy.yml` i enganxeu-hi el contingut del fitxer.

## Domini propi (opcional)

Si el centre té un domini, es pot configurar a *Settings → Pages → Custom domain*. No cal canviar res al codi (els camins són relatius); només cal actualitzar *Site URL* i `ALLOWED_ORIGIN`.
