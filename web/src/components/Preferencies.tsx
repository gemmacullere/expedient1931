import { useState } from "react";
import { desaPreferencies, llegeixPreferencies } from "../lib/preferencies.ts";

/** Opcions d'accessibilitat: moviment reduït i text més gran. */
export default function Preferencies() {
  const [p, setP] = useState(llegeixPreferencies());
  const [obert, setObert] = useState(false);
  const canvia = (n: typeof p) => { setP(n); desaPreferencies(n); };
  return (
    <div className="relative">
      <button className="btn btn-secundari !min-h-[40px] text-sm" aria-expanded={obert} onClick={() => setObert((v) => !v)}>
        Accessibilitat
      </button>
      {obert && (
        <div className="fitxa absolute right-0 top-12 z-20 w-64 p-3 space-y-2 text-sm">
          <label className="flex gap-2 items-center">
            <input type="checkbox" checked={p.moviment === "reduit"} onChange={(e) => canvia({ ...p, moviment: e.target.checked ? "reduit" : "normal" })} />
            Redueix les animacions
          </label>
          <label className="flex gap-2 items-center">
            <input type="checkbox" checked={p.text === "gran"} onChange={(e) => canvia({ ...p, text: e.target.checked ? "gran" : "normal" })} />
            Text més gran
          </label>
          <p className="text-xs text-ink-2">L'aplicació no fa servir sons. Aquestes opcions només es desen en aquest dispositiu.</p>
        </div>
      )}
    </div>
  );
}
