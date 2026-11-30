// Generació dels llibres Excel de qualificacions (funciona al navegador i a Node).
import ExcelJS from "exceljs";
import JSZip from "jszip";
import { textSegur } from "./seguretat.ts";
import { ordenaAlumnes, nomLlista } from "../ordenacio.ts";
import { aRellotgeMadrid } from "../dates.ts";
import { PES_FINAL, PES_MISSIONS } from "../notes.ts";

export type DadesExport = {
  generated_at: string; class_id: string; final_threshold: number; activities_total: number;
  students: { id: string; first_name: string; last_name1: string; last_name2: string; email: string; class_id: string; active: boolean;
    first_access_at: string | null; last_activity_at: string | null; activities_done: number;
    missions: { mission_id: number; status: string; passed_at: string | null }[] }[];
  attempts: { id: string; student_id: string; quiz_type: "missio" | "final"; mission_id: number | null; number: number; status: string;
    started_at: string; submitted_at: string | null; correct: number | null; unanswered: number | null; total: number;
    score: number | null; pass_threshold: number; counts_for_grade: boolean }[];
  answers: { attempt_id: string; position: number; question_id: string; version: number; stem: string; selected: string | null;
    correct: string | null; is_correct: boolean | null; answered_at: string | null }[];
};

const SEPIA = "FF7A3E1D", DESTACAT = "FFF6E3A8";
const VORA = { style: "thin" as const, color: { argb: "FFC9B892" } };
const ESTAT_MISSIO: Record<string, string> = { bloquejada: "Bloquejada", disponible: "En curs", activitats_completades: "Activitats completades", superada: "Superada" };
const ESTAT_INTENT: Record<string, string> = { superat: "Superat", no_superat: "No superat", anullat: "Anul·lat", lliurat: "Lliurat" };
const FORMAT_DATA = "dd/mm/yyyy hh:mm";
const num = (v: unknown) => (v === null || v === undefined || v === "" ? null : Number(v));

function preparaFull(ws: ExcelJS.Worksheet, capcaleres: { header: string; key: string; width: number; fmt?: string }[]) {
  ws.columns = capcaleres.map((c) => ({ header: c.header, key: c.key, width: c.width, style: c.fmt ? { numFmt: c.fmt } : {} }));
  const h = ws.getRow(1);
  h.height = 32;
  h.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, name: "Calibri", size: 11 };
    cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: SEPIA } };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = { top: VORA, bottom: VORA, left: VORA, right: VORA };
  });
  ws.views = [{ state: "frozen", ySplit: 1, xSplit: 0 }];
}
function acabaFull(ws: ExcelJS.Worksheet) {
  const files = ws.rowCount;
  ws.autoFilter = { from: { row: 1, column: 1 }, to: { row: Math.max(1, files), column: ws.columnCount } };
  for (let r = 2; r <= files; r++) {
    const row = ws.getRow(r);
    row.eachCell({ includeEmpty: true }, (cell) => {
      cell.border = { bottom: VORA };
      cell.alignment = { vertical: "top", wrapText: typeof cell.value === "string" && cell.value.length > 40, ...(cell.alignment ?? {}) };
    });
    if (r % 2 === 0) row.eachCell({ includeEmpty: true }, (cell) => { if (!cell.fill || (cell.fill as ExcelJS.FillPattern).pattern !== "solid") cell.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFBF7EC" } }; });
  }
}

export function construeixLlibre(d: DadesExport): ExcelJS.Workbook {
  const wb = new ExcelJS.Workbook();
  wb.creator = "Expedient 1931"; wb.created = new Date(d.generated_at);
  wb.calcProperties = { fullCalcOnLoad: true };
  const alumnes = ordenaAlumnes(d.students);
  const comptable = (sid: string, tipus: string, m: number | null) =>
    d.attempts.find((a) => a.student_id === sid && a.quiz_type === tipus && a.counts_for_grade && (tipus === "final" || a.mission_id === m));

  // ---------- 1. Qualificacions ----------
  const q = wb.addWorksheet("Qualificacions", { properties: { tabColor: { argb: SEPIA } } });
  preparaFull(q, [
    { header: "Primer cognom", key: "c1", width: 18 }, { header: "Segon cognom", key: "c2", width: 18 }, { header: "Nom", key: "nom", width: 16 },
    { header: "Correu electrònic", key: "email", width: 30 }, { header: "Classe", key: "cl", width: 8 },
    ...[1, 2, 3, 4, 5, 6].map((m) => ({ header: `Missió ${m} (1r intent)`, key: `m${m}`, width: 11, fmt: "0.00" })),
    { header: "Mitjana missions", key: "mit", width: 12, fmt: "0.00" },
    { header: "Encerts test final", key: "enc", width: 11, fmt: "0" }, { header: "Preguntes test final", key: "tot", width: 11, fmt: "0" },
    { header: "Test final (sobre 10)", key: "fin", width: 12, fmt: "0.00" },
    { header: `NOTA FINAL (missions × ${String(PES_MISSIONS).replace(".", ",")} + final × ${String(PES_FINAL).replace(".", ",")})`, key: "nota", width: 16, fmt: "0.00" },
    { header: "Estat de la qualificació", key: "estat", width: 16 },
  ]);
  alumnes.forEach((s, i) => {
    const r = i + 2;
    const notes = [1, 2, 3, 4, 5, 6].map((m) => num(comptable(s.id, "missio", m)?.score));
    const f = comptable(s.id, "final", null);
    const mit = notes.every((n) => n !== null) ? (notes as number[]).reduce((a, b) => a + b, 0) / 6 : null;
    const fin = f && f.correct !== null ? (f.correct / f.total) * 10 : null;
    const nota = mit !== null && fin !== null ? mit * PES_MISSIONS + fin * PES_FINAL : null;
    q.addRow({
      c1: textSegur(s.last_name1), c2: textSegur(s.last_name2), nom: textSegur(s.first_name), email: textSegur(s.email), cl: s.class_id,
      ...Object.fromEntries(notes.map((n, k) => [`m${k + 1}`, n])),
      mit: { formula: `IF(COUNT(F${r}:K${r})=6,AVERAGE(F${r}:K${r}),"")`, result: mit ?? "" },
      enc: f ? f.correct : null, tot: f ? f.total : null,
      fin: { formula: `IF(OR(M${r}="",N${r}="",N${r}=0),"",M${r}/N${r}*10)`, result: fin ?? "" },
      nota: { formula: `IF(AND(ISNUMBER(L${r}),ISNUMBER(O${r})),L${r}*${PES_MISSIONS}+O${r}*${PES_FINAL},"")`, result: nota ?? "" },
      estat: { formula: `IF(ISNUMBER(P${r}),"Definitiva","Pendent")`, result: nota !== null ? "Definitiva" : "Pendent" },
    });
    const c = q.getCell(`P${r}`);
    c.font = { bold: true, size: 12 }; c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: DESTACAT } };
    c.border = { left: { style: "medium", color: { argb: SEPIA } }, right: { style: "medium", color: { argb: SEPIA } }, bottom: VORA };
  });
  acabaFull(q);
  for (let r = 2; r <= alumnes.length + 1; r++) q.getCell(`P${r}`).fill = { type: "pattern", pattern: "solid", fgColor: { argb: DESTACAT } };
  const ultima = Math.max(2, alumnes.length + 1);
  q.addConditionalFormatting({ ref: `F2:K${ultima}`, rules: [
    { type: "cellIs", operator: "lessThan", formulae: ["5"], priority: 1, style: { font: { color: { argb: "FF9B1C1C" }, bold: true } } },
  ] });
  q.addConditionalFormatting({ ref: `P2:P${ultima}`, rules: [
    { type: "cellIs", operator: "lessThan", formulae: ["5"], priority: 2, style: { font: { color: { argb: "FF9B1C1C" }, bold: true } } },
    { type: "cellIs", operator: "greaterThanOrEqual" as never, formulae: ["9"], priority: 3, style: { font: { color: { argb: "FF2F5D3A" }, bold: true } } },
  ] });
  q.addConditionalFormatting({ ref: `Q2:Q${ultima}`, rules: [
    { type: "containsText", operator: "containsText", text: "Pendent", priority: 4, style: { font: { color: { argb: "FF7A5A00" }, italic: true } } },
  ] });
  q.getCell("P1").fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FF5C2C12" } };

  // ---------- 2. Progrés ----------
  const p = wb.addWorksheet("Progrés");
  preparaFull(p, [
    { header: "Alumne", key: "nom", width: 30 }, { header: "Classe", key: "cl", width: 8 }, { header: "Compte", key: "act", width: 11 },
    { header: "Primer accés", key: "pa", width: 17, fmt: FORMAT_DATA }, { header: "Darrera activitat", key: "da", width: 17, fmt: FORMAT_DATA },
    { header: "Activitats completades", key: "ac", width: 12, fmt: "0" }, { header: "Activitats obligatòries", key: "at", width: 12, fmt: "0" },
    ...[1, 2, 3, 4, 5, 6].map((m) => ({ header: `Missió ${m}`, key: `m${m}`, width: 14 })),
    { header: "Missions superades", key: "ms", width: 11, fmt: "0" }, { header: "Test final", key: "tf", width: 14 },
  ]);
  alumnes.forEach((s, i) => {
    const r = i + 2;
    const f = comptable(s.id, "final", null);
    p.addRow({
      nom: textSegur(nomLlista(s)), cl: s.class_id, act: s.active ? "Actiu" : "Desactivat",
      pa: aRellotgeMadrid(s.first_access_at), da: aRellotgeMadrid(s.last_activity_at), ac: s.activities_done, at: d.activities_total,
      ...Object.fromEntries([1, 2, 3, 4, 5, 6].map((m) => [`m${m}`, ESTAT_MISSIO[s.missions.find((x) => x.mission_id === m)?.status ?? "bloquejada"]])),
      ms: { formula: `COUNTIF(H${r}:M${r},"Superada")`, result: s.missions.filter((x) => x.status === "superada").length },
      tf: f ? ESTAT_INTENT[f.status] ?? f.status : "Pendent",
    });
  });
  acabaFull(p);
  p.addConditionalFormatting({ ref: `H2:M${ultima}`, rules: [
    { type: "containsText", operator: "containsText", text: "Superada", priority: 1, style: { font: { color: { argb: "FF2F5D3A" }, bold: true } } },
  ] });

  // ---------- 3. Historial d'intents ----------
  const h = wb.addWorksheet("Historial d'intents");
  preparaFull(h, [
    { header: "Alumne", key: "nom", width: 30 }, { header: "Classe", key: "cl", width: 8 }, { header: "Prova", key: "pr", width: 12 },
    { header: "Intent", key: "n", width: 8, fmt: "0" }, { header: "Inici", key: "ini", width: 17, fmt: FORMAT_DATA }, { header: "Lliurament", key: "fi", width: 17, fmt: FORMAT_DATA },
    { header: "Encerts", key: "enc", width: 9, fmt: "0" }, { header: "En blanc", key: "bl", width: 9, fmt: "0" }, { header: "Errors", key: "err", width: 9, fmt: "0" },
    { header: "Preguntes", key: "tot", width: 10, fmt: "0" }, { header: "Nota", key: "nota", width: 9, fmt: "0.00" }, { header: "Llindar", key: "ll", width: 9, fmt: "0.00" },
    { header: "Estat", key: "es", width: 12 }, { header: "Compta per a la nota", key: "co", width: 12 },
  ]);
  let r = 1;
  for (const s of alumnes) {
    for (const a of d.attempts.filter((x) => x.student_id === s.id)) {
      r++;
      h.addRow({
        nom: textSegur(nomLlista(s)), cl: s.class_id, pr: a.quiz_type === "final" ? "Test final" : `Missió ${a.mission_id}`, n: a.number,
        ini: aRellotgeMadrid(a.started_at), fi: aRellotgeMadrid(a.submitted_at), enc: a.correct, bl: a.unanswered,
        err: { formula: `IF(J${r}="","",J${r}-G${r}-H${r})`, result: a.correct === null ? "" : a.total - a.correct - (a.unanswered ?? 0) },
        tot: a.total, nota: num(a.score), ll: num(a.pass_threshold), es: ESTAT_INTENT[a.status] ?? a.status, co: a.counts_for_grade ? "Sí" : "No",
      });
    }
  }
  acabaFull(h);
  h.addConditionalFormatting({ ref: `N2:N${Math.max(2, r)}`, rules: [
    { type: "containsText", operator: "containsText", text: "Sí", priority: 1, style: { font: { bold: true, color: { argb: SEPIA } } } },
  ] });

  // ---------- 4. Evidències d'avaluació ----------
  const e = wb.addWorksheet("Evidències d'avaluació");
  preparaFull(e, [
    { header: "Alumne", key: "nom", width: 28 }, { header: "Prova", key: "pr", width: 11 }, { header: "Intent", key: "n", width: 7, fmt: "0" },
    { header: "Compta", key: "co", width: 8 }, { header: "Núm. pregunta", key: "pos", width: 9, fmt: "0" }, { header: "Codi (versió)", key: "id", width: 11 },
    { header: "Enunciat", key: "st", width: 55 }, { header: "Resposta de l'alumne", key: "sel", width: 38 }, { header: "Resposta correcta", key: "cor", width: 38 },
    { header: "Resultat", key: "res", width: 10 }, { header: "Hora de resposta", key: "hr", width: 17, fmt: FORMAT_DATA },
  ]);
  const perIntent = new Map(d.attempts.map((a) => [a.id, a]));
  const perAlumne = new Map(alumnes.map((s) => [s.id, s]));
  const ordre = new Map(alumnes.map((s, i) => [s.id, i]));
  const respostes = [...d.answers].sort((x, y) => {
    const ax = perIntent.get(x.attempt_id)!, ay = perIntent.get(y.attempt_id)!;
    return (ordre.get(ax.student_id)! - ordre.get(ay.student_id)!) || (ax.quiz_type === ay.quiz_type ? 0 : ax.quiz_type === "missio" ? -1 : 1)
      || ((ax.mission_id ?? 0) - (ay.mission_id ?? 0)) || (ax.number - ay.number) || (x.position - y.position);
  });
  for (const x of respostes) {
    const a = perIntent.get(x.attempt_id); if (!a) continue;
    const s = perAlumne.get(a.student_id); if (!s) continue;
    e.addRow({
      nom: textSegur(nomLlista(s)), pr: a.quiz_type === "final" ? "Final" : `Missió ${a.mission_id}`, n: a.number, co: a.counts_for_grade ? "Sí" : "No",
      pos: x.position, id: textSegur(`${x.question_id} (v${x.version})`), st: textSegur(x.stem), sel: textSegur(x.selected ?? "(en blanc)"), cor: textSegur(x.correct ?? ""),
      res: x.is_correct === null ? "En blanc" : x.is_correct ? "Correcta" : "Incorrecta", hr: aRellotgeMadrid(x.answered_at),
    });
  }
  acabaFull(e);
  e.addConditionalFormatting({ ref: `J2:J${Math.max(2, e.rowCount)}`, rules: [
    { type: "containsText", operator: "containsText", text: "Incorrecta", priority: 1, style: { font: { color: { argb: "FF9B1C1C" } } } },
  ] });

  for (const ws of [q, p, h, e]) {
    ws.pageSetup = { orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0, printTitlesRow: "1:1" };
    ws.headerFooter = { oddFooter: `&L4t d'ESO ${d.class_id} · Expedient 1931&RPàgina &P de &N` };
  }
  return wb;
}

export const nomFitxer = (classe: string) => `Qualificacions_4ESO_${classe}.xlsx`;

export async function llibreABuffer(wb: ExcelJS.Workbook): Promise<ArrayBuffer> {
  return (await wb.xlsx.writeBuffer()) as ArrayBuffer;
}

export async function zipDeLlibres(fitxers: { nom: string; dades: ArrayBuffer }[]): Promise<Blob | Uint8Array> {
  const zip = new JSZip();
  for (const f of fitxers) zip.file(f.nom, f.dades);
  return typeof Blob !== "undefined" && typeof window !== "undefined"
    ? zip.generateAsync({ type: "blob", compression: "DEFLATE" })
    : zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}
