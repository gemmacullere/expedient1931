// Ordenació alfabètica catalana: primer cognom, segon cognom i nom.
const col = new Intl.Collator("ca", { sensitivity: "base", ignorePunctuation: false, numeric: true });
export type AmbNom = { first_name: string; last_name1: string; last_name2?: string | null };

export function comparaAlumnes(a: AmbNom, b: AmbNom): number {
  return col.compare(a.last_name1, b.last_name1) || col.compare(a.last_name2 ?? "", b.last_name2 ?? "") || col.compare(a.first_name, b.first_name);
}
export const ordenaAlumnes = <T extends AmbNom>(llista: T[]) => [...llista].sort(comparaAlumnes);
export const nomComplet = (a: AmbNom) => [a.first_name, a.last_name1, a.last_name2].filter(Boolean).join(" ");
export const nomLlista = (a: AmbNom) => `${[a.last_name1, a.last_name2].filter(Boolean).join(" ")}, ${a.first_name}`;
