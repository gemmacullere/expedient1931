// Validació de la importació d'alumnat (mateixes regles que la funció del servidor).
export const EMAIL_RE = /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/;
export const CAPCALERES = ["Nom", "Primer cognom", "Segon cognom", "Correu electrònic", "Classe"] as const;
export type FilaAlumne = { first_name: string; last_name1: string; last_name2: string; email: string; class_id: string };
export type FilaValidada = FilaAlumne & { fila: number; errors: string[]; avisos: string[] };

const net = (v: unknown) => String(v ?? "").replace(/\s+/g, " ").trim();
const segur = (v: unknown) => net(v).replace(/[\u0000-\u001f\u007f]/g, "").slice(0, 80);
const normCap = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z]/g, "");

export function normalitzaClasse(v: unknown): string {
  return net(v).toUpperCase().replace(/^4T\s*(D'ESO|DESO|ESO)?\s*/i, "").replace(/^4\s*/, "").replace(/^ESO\s*/, "").trim();
}

/** Troba l'índex de cada columna obligatòria a partir de la fila de capçalera. */
export function mapaCapcaleres(capcalera: unknown[]): { mapa: Record<string, number>; falten: string[] } {
  const norm = capcalera.map((c) => normCap(net(c)));
  const mapa: Record<string, number> = {}; const falten: string[] = [];
  for (const c of CAPCALERES) {
    const i = norm.indexOf(normCap(c));
    if (i === -1) falten.push(c); else mapa[c] = i;
  }
  return { mapa, falten };
}

export function validaFiles(files: unknown[][], existents: Set<string> = new Set()): FilaValidada[] {
  const vistos = new Map<string, number>();
  return files.map((cel, i) => {
    const f: FilaAlumne = {
      first_name: segur(cel[0]), last_name1: segur(cel[1]), last_name2: segur(cel[2]),
      email: net(typeof cel[3] === "object" && cel[3] !== null && "text" in (cel[3] as object) ? (cel[3] as { text: string }).text : cel[3]).toLowerCase().replace(/^mailto:/, ""),
      class_id: normalitzaClasse(cel[4]),
    };
    const errors: string[] = []; const avisos: string[] = [];
    if (!f.first_name) errors.push("Falta el nom");
    if (!f.last_name1) errors.push("Falta el primer cognom");
    if (!f.email) errors.push("Falta el correu electrònic");
    else if (!EMAIL_RE.test(f.email) || f.email.length > 254) errors.push("Correu electrònic amb format incorrecte");
    if (!["A", "B", "C"].includes(f.class_id)) errors.push("La classe ha de ser A, B o C");
    if (f.email && vistos.has(f.email)) errors.push(`Correu repetit (també a la fila ${vistos.get(f.email)! + 2})`);
    if (f.email) vistos.set(f.email, vistos.get(f.email) ?? i);
    if (f.email === "nom.cognom@insalpicat.cat") errors.push("És la fila d'exemple de la plantilla: esborra-la");
    if (!f.last_name2) avisos.push("Sense segon cognom");
    if (existents.has(f.email)) avisos.push("Ja existeix: s'actualitzarà només si tries «actualitzar»");
    return { ...f, fila: i + 2, errors, avisos };
  });
}
