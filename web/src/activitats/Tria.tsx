import type { PayloadActivitat } from "../lib/tipus.ts";
import { GraficBarres } from "../components/GraficBarres.tsx";
import { Marca, type PropsTipus } from "./comu.ts";

// Preguntes d'interpretació (de fonts o d'un gràfic) amb opcions.
export default function Tria({ payload, valor, onCanvi, marques, bloquejat, idBase }: PropsTipus<PayloadActivitat>) {
  return (
    <div className="space-y-4">
      {payload.grafic && <GraficBarres titol={payload.grafic.titol} unitat={payload.grafic.unitat} nota={payload.grafic.nota} series={payload.grafic.series} />}
      {(payload.preguntes ?? []).map((p, i) => (
        <fieldset key={p.id} className={`fitxa p-4 ${marques && marques[p.id] === false ? "border-stamp border-2" : ""}`}>
          <legend className="font-bold px-1"><span className="font-display text-sepia mr-2">{i + 1}.</span>{p.text}</legend>
          <div className="mt-2 space-y-1">
            {p.opcions.map((o) => (
              <label key={o.id} className={`flex gap-3 items-start rounded p-2 cursor-pointer border-2 ${valor[p.id] === o.id ? "border-sepia bg-paper" : "border-transparent hover:bg-paper"}`}>
                <input type="radio" className="mt-1.5 h-4 w-4 accent-[#7a3e1d]" name={`${idBase}-${p.id}`} value={o.id}
                  checked={valor[p.id] === o.id} disabled={bloquejat} onChange={() => onCanvi({ ...valor, [p.id]: o.id })} />
                <span>{o.text}</span>
              </label>
            ))}
          </div>
          {marques && <div className="mt-1 text-sm"><Marca ok={marques[p.id]} /></div>}
        </fieldset>
      ))}
    </div>
  );
}
