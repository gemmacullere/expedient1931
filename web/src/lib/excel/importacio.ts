// Lectura del fitxer .xlsx d'alumnat i generació de la plantilla.
import ExcelJS from "exceljs";
import { CAPCALERES, mapaCapcaleres, validaFiles, type FilaValidada } from "./validacio.ts";

const MAX_FILES = 300;
const valorCel = (v: ExcelJS.CellValue): unknown => {
  if (v === null || v === undefined) return "";
  if (typeof v === "object") {
    if ("text" in v && typeof v.text === "string") return v.text;                 // hipervincles
    if ("richText" in v) return v.richText.map((t) => t.text).join("");            // text enriquit
    if ("result" in v) return v.result ?? "";                                     // fórmules: només el resultat
  }
  return v;
};

export async function llegeixAlumnes(buffer: ArrayBuffer, existents: Set<string>): Promise<{ files: FilaValidada[]; error?: string }> {
  const wb = new ExcelJS.Workbook();
  try { await wb.xlsx.load(buffer); } catch { return { files: [], error: "El fitxer no és un Excel (.xlsx) vàlid." }; }
  const ws = wb.worksheets[0];
  if (!ws) return { files: [], error: "El fitxer no té cap full." };
  const capcalera = (ws.getRow(1).values as ExcelJS.CellValue[]).slice(1).map(valorCel);
  const { mapa, falten } = mapaCapcaleres(capcalera);
  if (falten.length) return { files: [], error: `Falten columnes obligatòries: ${falten.join(", ")}. Fes servir la plantilla.` };
  const files: unknown[][] = [];
  ws.eachRow({ includeEmpty: false }, (row, n) => {
    if (n === 1) return;
    const vals = (row.values as ExcelJS.CellValue[]);
    const fila = CAPCALERES.map((c) => valorCel(vals[mapa[c] + 1]));
    if (fila.some((x) => String(x ?? "").trim() !== "")) files.push(fila);
  });
  if (files.length === 0) return { files: [], error: "El fitxer no conté cap alumne." };
  if (files.length > MAX_FILES) return { files: [], error: `Massa files (${files.length}). El màxim és ${MAX_FILES}.` };
  return { files: validaFiles(files, existents) };
}

export async function plantillaImportacio(): Promise<ArrayBuffer> {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Expedient 1931";
  const ws = wb.addWorksheet("Alumnat");
  ws.columns = [
    { header: "Nom", key: "n", width: 18 }, { header: "Primer cognom", key: "c1", width: 20 }, { header: "Segon cognom", key: "c2", width: 20 },
    { header: "Correu electrònic", key: "e", width: 34 }, { header: "Classe", key: "cl", width: 10 },
  ];
  ws.getRow(1).eachCell((c) => {
    c.font = { bold: true, color: { argb: "FFFFFFFF" } };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF7A3E1D" } };
  });
  ws.addRow({ n: "Exemple", c1: "Esborra", c2: "Aquesta fila", e: "nom.cognom@insalpicat.cat", cl: "A" });
  ws.getRow(2).font = { italic: true, color: { argb: "FF7A5A00" } };
  for (let r = 2; r <= 200; r++) ws.getCell(`E${r}`).dataValidation = { type: "list", allowBlank: true, formulae: ['"A,B,C"'],
    showErrorMessage: true, errorTitle: "Classe", error: "La classe ha de ser A, B o C." };
  ws.views = [{ state: "frozen", ySplit: 1 }];
  const ajuda = wb.addWorksheet("Instruccions");
  ajuda.getColumn(1).width = 100;
  [
    "Com omplir la plantilla",
    "1. Una fila per alumne al full «Alumnat». No canvieu el nom de les columnes.",
    "2. Nom i Primer cognom són obligatoris. Segon cognom és opcional.",
    "3. Correu electrònic: el correu de l'institut de l'alumne (s'hi enviarà el codi d'accés).",
    "4. Classe: A, B o C.",
    "5. Esborreu la fila d'exemple abans d'importar.",
    "6. Al panell, «Importar Excel» mostra una previsualització amb els errors abans de desar res.",
  ].forEach((t, i) => { const c = ajuda.getCell(`A${i + 1}`); c.value = t; if (i === 0) c.font = { bold: true, size: 14 }; });
  return (await wb.xlsx.writeBuffer()) as ArrayBuffer;
}
