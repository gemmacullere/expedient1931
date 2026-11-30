import { useEffect, useMemo, useState } from "react";
import type { PayloadActivitat } from "../lib/tipus.ts";
import { Marca, type PropsTipus } from "./comu.ts";

// Ordenació: botons «amunt/avall» (teclat) i arrossegar i deixar anar.
// La resposta és { element: posició } amb posicions "1"…"n".
export default function Ordenar({ payload, valor, onCanvi, marques, bloquejat }: PropsTipus<PayloadActivitat>) {
  const els = payload.elements ?? [];
  const ordre = useMemo(() => {
    const ambPos = els.every((e) => valor[e.id]);
    return ambPos ? [...els].sort((a, b) => Number(valor[a.id]) - Number(valor[b.id])) : els;
  }, [els, valor]);
  const [arr, setArr] = useState<number | null>(null);
  const [avis, setAvis] = useState("");

  const desa = (llista: typeof els, missatge?: string) => {
    const r: Record<string, string> = {};
    llista.forEach((e, i) => { r[e.id] = String(i + 1); });
    onCanvi(r); if (missatge) setAvis(missatge);
  };
  // Desa l'ordre inicial perquè la resposta sempre tingui totes les posicions.
  useEffect(() => { if (!bloquejat && !els.every((e) => valor[e.id])) desa(els); }, []); // eslint-disable-line
  const mou = (i: number, d: number) => {
    const j = i + d; if (j < 0 || j >= ordre.length) return;
    const n = [...ordre]; [n[i], n[j]] = [n[j], n[i]];
    desa(n, `«${ordre[i].text}» ara és a la posició ${j + 1}.`);
  };
  const deixa = (j: number) => {
    if (arr === null || arr === j) return;
    const n = [...ordre]; const [x] = n.splice(arr, 1); n.splice(j, 0, x); desa(n); setArr(null);
  };

  return (
    <div>
      <p className="text-sm text-ink-2 mb-2">Fes servir els botons ▲ ▼ o arrossega les fitxes. De dalt (més antic o primer) a baix (més recent o últim).</p>
      <ol className="space-y-2">
        {ordre.map((e, i) => (
          <li key={e.id} draggable={!bloquejat} onDragStart={() => setArr(i)} onDragOver={(ev) => ev.preventDefault()} onDrop={() => deixa(i)}
            className={`fitxa flex items-center gap-3 p-2 ${marques && marques[e.id] === false ? "border-stamp border-2" : ""}`}>
            <span className="font-display text-sepia w-8 text-center text-lg" aria-hidden="true">{i + 1}</span>
            <span className="flex-1">{e.text}</span>
            {marques && <Marca ok={marques[e.id]} />}
            <span className="flex gap-1">
              <button type="button" className="btn btn-secundari !min-h-[40px] !px-3" disabled={bloquejat || i === 0}
                onClick={() => mou(i, -1)} aria-label={`Puja «${e.text}»`}>▲</button>
              <button type="button" className="btn btn-secundari !min-h-[40px] !px-3" disabled={bloquejat || i === ordre.length - 1}
                onClick={() => mou(i, 1)} aria-label={`Baixa «${e.text}»`}>▼</button>
            </span>
          </li>
        ))}
      </ol>
      <p aria-live="polite" className="sr-only">{avis}</p>
    </div>
  );
}
