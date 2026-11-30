#!/usr/bin/env node
// Descarrega les imatges d'arxiu de Wikimedia Commons a public/arxiu/ (s'executa al build).
// Només es descarreguen fitxers que han estat revisats (vegeu FONTS_HISTORIQUES.md);
// es fa servir una miniatura de 1280 px i una pausa entre peticions per respectar Commons.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const desti = join(here, "..", "public");
const manifest = JSON.parse(readFileSync(join(here, "imatges.json"), "utf8"));
const UA = "Expedient1931-ImageFetcher/1.0 (educational project; https://github.com)";
const pausa = (ms) => new Promise((r) => setTimeout(r, ms));
mkdirSync(join(desti, "arxiu"), { recursive: true });

let ok = 0, existents = 0, errors = 0;
for (const img of manifest) {
  const fitxer = join(desti, img.path);
  if (existsSync(fitxer)) { existents++; continue; }
  try {
    const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&prop=imageinfo&iiprop=url&iiurlwidth=1280&titles=${encodeURIComponent("File:" + img.commons)}`;
    const info = await (await fetch(api, { headers: { "User-Agent": UA } })).json();
    const pagina = Object.values(info.query.pages)[0];
    const url = pagina?.imageinfo?.[0]?.thumburl ?? pagina?.imageinfo?.[0]?.url;
    if (!url) throw new Error("sense URL");
    const r = await fetch(url, { headers: { "User-Agent": UA } });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    writeFileSync(fitxer, Buffer.from(await r.arrayBuffer()));
    ok++;
  } catch (e) {
    errors++;
    console.warn(`No s'ha pogut descarregar ${img.commons}: ${e.message}. La interfície mostrarà l'enllaç a l'original.`);
  }
  await pausa(400);
}
console.log(`Imatges: ${ok} descarregades, ${existents} ja hi eren, ${errors} amb errors (de ${manifest.length}).`);
