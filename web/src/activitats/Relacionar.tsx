import type { PayloadActivitat } from "../lib/tipus.ts";
import { Marca, type PropsTipus } from "./comu.ts";

// Relacionar: per a cada element de l'esquerra, es tria el seu parell de la dreta.
export default function Relacionar({ payload, valor, onCanvi, marques, bloquejat, idBase }: PropsTipus<PayloadActivitat>) {
  const esq = payload.esquerra ?? []; const dre = payload.dreta ?? [];
  const usats = new Set(Object.values(valor));
  return (
    <ul className="space-y-3">
      {esq.map((e, i) => (
        <li key={e.id} className={`fitxa p-3 grid gap-2 md:grid-cols-2 md:items-center ${marques && marques[e.id] === false ? "border-stamp border-2" : ""}`}>
          <label htmlFor={`${idBase}-${e.id}`} className="font-bold"><span className="font-display text-sepia mr-2">{i + 1}.</span>{e.text}</label>
          <div>
            <select id={`${idBase}-${e.id}`} className="camp" disabled={bloquejat} value={valor[e.id] ?? ""}
              onChange={(ev) => onCanvi({ ...valor, [e.id]: ev.target.value })}>
              <option value="">— Tria la relació —</option>
              {dre.map((d) => (
                <option key={d.id} value={d.id}>{usats.has(d.id) && valor[e.id] !== d.id ? "• " : ""}{d.text}</option>
              ))}
            </select>
            {marques && <div className="mt-1 text-sm"><Marca ok={marques[e.id]} /></div>}
          </div>
        </li>
      ))}
    </ul>
  );
}
