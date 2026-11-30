import { useEffect, useState } from "react";
import { rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import { Avis, Barra, Carregant, Titol } from "../../components/ui.tsx";

type E = { id: string; sort_date: string; date_text: string; title: string; description: string; scope: string; mission_id: number };
const AMBITS = ["Espanya", "Catalunya", "Europa"];

export default function Cronologia() {
  const [d, setD] = useState<{ events: E[]; total: number } | null>(null);
  const [filtre, setFiltre] = useState<string[]>(AMBITS);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { rpc<{ events: E[]; total: number }>("get_timeline").then(setD).catch((e) => setError(missatge(e))); }, []);
  if (error) return <Avis>{error}</Avis>;
  if (!d) return <Carregant />;
  const ev = d.events.filter((e) => filtre.includes(e.scope));
  return (
    <div className="max-w-3xl">
      <Titol petit="Línia del temps">Cronologia interactiva</Titol>
      <p className="text-ink-2 mb-3">Cada vegada que completes les activitats d'una missió, s'hi afegeixen nous esdeveniments.</p>
      <div className="max-w-md mb-4"><Barra valor={d.events.length} max={d.total} etiqueta="Esdeveniments desbloquejats" /></div>
      <fieldset className="mb-6 flex flex-wrap gap-4"><legend className="font-bold mb-1">Mostra</legend>
        {AMBITS.map((a) => (
          <label key={a} className="flex items-center gap-2"><input type="checkbox" checked={filtre.includes(a)}
            onChange={(e) => setFiltre((f) => e.target.checked ? [...f, a] : f.filter((x) => x !== a))} />{a}</label>
        ))}
      </fieldset>
      {ev.length === 0 ? <p>Encara no hi ha esdeveniments desbloquejats amb aquest filtre.</p> : (
        <ol className="border-l-4 border-sepia ml-3">
          {ev.map((e) => (
            <li key={e.id} className="relative pl-6 pb-6">
              <span aria-hidden="true" className={`absolute -left-[11px] top-1 w-[18px] h-[18px] rounded-full border-4 border-paper ${e.scope === "Catalunya" ? "bg-stamp" : e.scope === "Europa" ? "bg-ink-2" : "bg-sepia"}`} />
              <p className="font-display text-sepia">{e.date_text} <span className="text-xs font-sans text-ink-2">· {e.scope}</span></p>
              <h2 className="font-bold text-lg">{e.title}</h2>
              <p className="lectura">{e.description}</p>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}
