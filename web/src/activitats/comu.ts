import { createElement } from "react";
export type Resposta = Record<string, string>;
export type PropsTipus<P> = {
  payload: P; valor: Resposta; onCanvi: (r: Resposta) => void;
  marques: Record<string, boolean> | null; bloquejat: boolean; idBase: string;
};
export function Marca({ ok }: { ok: boolean | undefined }) {
  if (ok === undefined) return null;
  return createElement("span", { className: ok ? "text-ok font-bold" : "text-stamp font-bold" }, ok ? "✓ Correcte" : "✗ Revisa-ho");
}
