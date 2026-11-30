import type { PayloadActivitat } from "../lib/tipus.ts";
import type { PropsTipus } from "./comu.ts";

// Text amb buits: cada buit és un desplegable.
export default function Completar({ payload, valor, onCanvi, marques, bloquejat, idBase }: PropsTipus<PayloadActivitat>) {
  const trossos = (payload.text ?? "").split(/(\{\{[a-z0-9]+\}\})/g);
  let n = 0;
  return (
    <p className="fitxa p-5 lectura leading-[2.6]">
      {trossos.map((t, i) => {
        const m = t.match(/^\{\{([a-z0-9]+)\}\}$/);
        if (!m) return <span key={i}>{t}</span>;
        const b = m[1]; n++;
        const ok = marques?.[b];
        return (
          <span key={i} className="inline-block mx-1 align-middle">
            <label className="sr-only" htmlFor={`${idBase}-${b}`}>Espai {n}</label>
            <select id={`${idBase}-${b}`} disabled={bloquejat} value={valor[b] ?? ""}
              onChange={(ev) => onCanvi({ ...valor, [b]: ev.target.value })}
              className={`camp !w-auto !min-h-[38px] !py-1 font-sans text-base ${ok === false ? "!border-stamp" : ok ? "!border-ok" : ""}`}
              aria-invalid={ok === false || undefined}>
              <option value="">{`(${n}) …`}</option>
              {(payload.buits?.[b] ?? []).map((o) => <option key={o.id} value={o.id}>{o.text}</option>)}
            </select>
            {ok !== undefined && <span className={ok ? "text-ok" : "text-stamp"} aria-label={ok ? "correcte" : "cal revisar-ho"}>{ok ? " ✓" : " ✗"}</span>}
          </span>
        );
      })}
    </p>
  );
}
