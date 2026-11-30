// Preferències de comoditat de cada dispositiu (no són dades d'avaluació).
export type Preferencies = { moviment: "normal" | "reduit"; text: "normal" | "gran" };
const CLAU = "expedient1931:preferencies";

export function llegeixPreferencies(): Preferencies {
  try {
    const p = JSON.parse(localStorage.getItem(CLAU) ?? "{}");
    return { moviment: p.moviment === "reduit" ? "reduit" : "normal", text: p.text === "gran" ? "gran" : "normal" };
  } catch {
    return { moviment: "normal", text: "normal" };
  }
}
export function desaPreferencies(p: Preferencies) {
  try { localStorage.setItem(CLAU, JSON.stringify(p)); } catch { /* sense emmagatzematge: no passa res */ }
  aplicaPreferencies(p);
}
export function aplicaPreferencies(p = llegeixPreferencies()) {
  document.documentElement.dataset.moviment = p.moviment;
  document.documentElement.dataset.text = p.text;
}
