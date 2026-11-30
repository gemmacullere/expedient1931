// Genera la plantilla d'importació i una exportació d'exemple amb dades FICTÍCIES.
// Ús: node --experimental-strip-types scripts/generar-mostres.ts <carpeta-destí>
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { construeixLlibre, llibreABuffer, nomFitxer, zipDeLlibres } from "../src/lib/excel/exportacio.ts";
import { plantillaImportacio } from "../src/lib/excel/importacio.ts";
import { dadesFicticies } from "../src/lib/excel/dades-ficticies.ts";

const desti = process.argv[2] ?? "mostres";
mkdirSync(desti, { recursive: true });
writeFileSync(join(desti, "Plantilla_importacio_alumnat.xlsx"), Buffer.from(await plantillaImportacio()));
const fitxers = [];
for (const c of ["A", "B", "C"]) {
  const dades = await llibreABuffer(construeixLlibre(dadesFicticies(c)));
  fitxers.push({ nom: nomFitxer(c), dades });
}
writeFileSync(join(desti, "EXEMPLE_FICTICI_" + nomFitxer("A")), Buffer.from(fitxers[0].dades));
writeFileSync(join(desti, "EXEMPLE_FICTICI_Qualificacions_4ESO.zip"), Buffer.from((await zipDeLlibres(fitxers)) as Uint8Array));
console.log("Mostres generades a", desti);
