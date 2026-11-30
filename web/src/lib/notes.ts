// Càlcul de la qualificació (mateixa regla que el servidor).
// Nota = mitjana de les notes del PRIMER intent de les 6 missions × 0,40
//      + (encerts del test final / total × 10) × 0,60
// Una prova pendent no compta com a zero: si en falta alguna, no hi ha nota definitiva.
export const PES_MISSIONS = 0.4;
export const PES_FINAL = 0.6;

export type Qualificacio = {
  mitjanaMissions: number | null;
  finalSobre10: number | null;
  nota: number | null;
  completa: boolean;
  pendents: number;
};

export function finalSobre10(encerts: number | null | undefined, total = 30): number | null {
  if (encerts === null || encerts === undefined || !(total > 0)) return null;
  return (encerts / total) * 10;
}

export function calculaQualificacio(notesMissions: (number | null | undefined)[], notaFinal: number | null | undefined): Qualificacio {
  const valides = notesMissions.filter((n): n is number => typeof n === "number" && Number.isFinite(n));
  const mitjana = valides.length === 6 ? valides.reduce((a, b) => a + b, 0) / 6 : null;
  const fin = typeof notaFinal === "number" && Number.isFinite(notaFinal) ? notaFinal : null;
  const pendents = (6 - valides.length) + (fin === null ? 1 : 0);
  const nota = mitjana !== null && fin !== null ? mitjana * PES_MISSIONS + fin * PES_FINAL : null;
  return { mitjanaMissions: mitjana, finalSobre10: fin, nota, completa: nota !== null, pendents };
}

// Format amb 2 decimals i coma (només per mostrar; internament es conserva la precisió).
export const fmt2 = (n: number | null | undefined) =>
  n === null || n === undefined || !Number.isFinite(Number(n)) ? "—" :
  new Intl.NumberFormat("ca-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(Number(n));
