import { useEffect, useMemo, useState } from "react";
import { rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import { Avis, Carregant, Titol } from "../../components/ui.tsx";

type T = { id: string; term: string; definition: string; mission_id: number };
const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export default function Glossari() {
  const [g, setG] = useState<T[] | null>(null);
  const [cerca, setCerca] = useState("");
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { rpc<T[]>("get_glossary").then(setG).catch((e) => setError(missatge(e))); }, []);
  const filtrat = useMemo(() => (g ?? []).filter((t) => !cerca || norm(t.term + " " + t.definition).includes(norm(cerca))), [g, cerca]);
  if (error) return <Avis>{error}</Avis>;
  if (!g) return <Carregant />;
  return (
    <div className="max-w-3xl">
      <Titol petit="Diccionari de l'arxiu">Glossari</Titol>
      <p className="text-ink-2 mb-3">Hi apareixen els conceptes de les missions que ja tens obertes.</p>
      <label htmlFor="cerca" className="etiqueta">Cerca un concepte</label>
      <input id="cerca" className="camp mb-4" type="search" value={cerca} onChange={(e) => setCerca(e.target.value)} />
      <p className="sr-only" aria-live="polite">{filtrat.length} conceptes</p>
      <dl className="space-y-3">{filtrat.map((t) => (
        <div key={t.id} className="fitxa p-4">
          <dt className="font-display text-lg text-sepia">{t.term} <span className="text-xs text-ink-2 font-sans">· Missió {t.mission_id}</span></dt>
          <dd className="lectura">{t.definition}</dd>
        </div>
      ))}</dl>
    </div>
  );
}
