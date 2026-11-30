import { useState } from "react";
import type { PayloadActivitat } from "../lib/tipus.ts";
import { Marca, type PropsTipus } from "./comu.ts";

// Classificació: cada element es pot assignar amb botons (teclat) o arrossegant-lo a una columna.
export default function Classificar({ payload, valor, onCanvi, marques, bloquejat, idBase }: PropsTipus<PayloadActivitat>) {
  const cats = payload.categories ?? []; const els = payload.elements ?? [];
  const [arrossegant, setArrossegant] = useState<string | null>(null);
  const assigna = (el: string, cat: string) => !bloquejat && onCanvi({ ...valor, [el]: cat });
  const sense = els.filter((e) => !valor[e.id]);

  const Targeta = ({ id, text }: { id: string; text: string }) => (
    <li draggable={!bloquejat} onDragStart={() => setArrossegant(id)} onDragEnd={() => setArrossegant(null)}
      className={`fitxa p-3 ${marques && marques[id] === false ? "border-stamp border-2" : ""}`}>
      <p className="mb-2">{text}</p>
      <div className="flex flex-wrap gap-1" role="group" aria-label={`Classifica: ${text}`}>
        {cats.map((c) => (
          <button key={c.id} type="button" disabled={bloquejat} aria-pressed={valor[id] === c.id}
            onClick={() => assigna(id, c.id)}
            className={`text-sm rounded px-2 py-1 border-2 min-h-[36px] ${valor[id] === c.id ? "bg-sepia text-white border-sepia" : "border-line bg-white hover:border-sepia"}`}>
            {c.label}
          </button>
        ))}
      </div>
      {marques && <div className="mt-1 text-sm"><Marca ok={marques[id]} /></div>}
    </li>
  );

  return (
    <div>
      {sense.length > 0 && (
        <section aria-labelledby={`${idBase}-pend`} className="mb-4">
          <h4 id={`${idBase}-pend`} className="font-bold mb-2">Per classificar ({sense.length})</h4>
          <ul className="grid gap-3 md:grid-cols-2">{sense.map((e) => <Targeta key={e.id} {...e} />)}</ul>
        </section>
      )}
      <div className={`grid gap-3 ${cats.length >= 4 ? "md:grid-cols-2 xl:grid-cols-4" : "md:grid-cols-3"}`}>
        {cats.map((c) => (
          <section key={c.id} aria-labelledby={`${idBase}-${c.id}`}
            onDragOver={(ev) => ev.preventDefault()} onDrop={() => arrossegant && assigna(arrossegant, c.id)}
            className={`carpeta p-3 min-h-[120px] ${arrossegant ? "outline-2 outline-dashed outline-sepia" : ""}`}>
            <h4 id={`${idBase}-${c.id}`} className="font-display text-sepia mb-2">{c.label}</h4>
            <ul className="space-y-2">{els.filter((e) => valor[e.id] === c.id).map((e) => <Targeta key={e.id} {...e} />)}</ul>
          </section>
        ))}
      </div>
    </div>
  );
}
