import { useEffect, useState } from "react";
import { rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import { dataHora } from "../../lib/dates.ts";
import { useAlumne } from "../../context/Alumne.tsx";
import { Avis, Barra, Carregant, Titol } from "../../components/ui.tsx";

type Q = { notes: { mission_id: number; body: string; updated_at: string }[];
  sources: { id: string; mission_id: number; title: string; date_text: string | null; kind: string; institution: string | null; url: string | null }[];
  sources_total: number };

export default function Quadern() {
  const { estat } = useAlumne();
  const [q, setQ] = useState<Q | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { rpc<Q>("get_notebook").then(setQ).catch((e) => setError(missatge(e))); }, []);
  if (error) return <Avis>{error}</Avis>;
  if (!q) return <Carregant />;
  const insignies = (estat?.missions ?? []).filter((m) => m.status === "superada");
  return (
    <div>
      <Titol petit="Material personal">Quadern d'investigació</Titol>
      <section className="mb-8">
        <h2 className="text-2xl mb-3">Insígnies d'expedient</h2>
        {insignies.length === 0 ? <p className="text-ink-2">Encara no has tancat cap expedient.</p> : (
          <ul className="flex flex-wrap gap-3">{insignies.map((m) => (
            <li key={m.id} className="segell text-ok bg-card px-3 py-2">Expedient {m.id} resolt · {m.title}</li>
          ))}</ul>
        )}
      </section>
      <section className="mb-8">
        <h2 className="text-2xl mb-3">Les meves notes</h2>
        {q.notes.filter((n) => n.body.trim()).length === 0 ? <p className="text-ink-2">Encara no has escrit cap nota. Pots fer-ho des de cada missió.</p> :
          q.notes.filter((n) => n.body.trim()).map((n) => (
            <article key={n.mission_id} className="fitxa p-4 mb-3">
              <h3 className="font-bold">Missió {n.mission_id} <span className="text-sm text-ink-2 font-normal">· {dataHora(n.updated_at)}</span></h3>
              <p className="whitespace-pre-line lectura mt-1">{n.body}</p>
            </article>
          ))}
      </section>
      <section>
        <h2 className="text-2xl mb-3">Inventari de documents examinats</h2>
        <div className="max-w-md mb-3"><Barra valor={q.sources.length} max={q.sources_total} etiqueta="Documents examinats" /></div>
        <table className="taula fitxa">
          <thead><tr><th>Missió</th><th>Document</th><th>Data</th><th>Arxiu</th></tr></thead>
          <tbody>{q.sources.map((s) => (
            <tr key={s.id}><td>{s.mission_id}</td><td>{s.url ? <a className="underline text-sepia" href={s.url} target="_blank" rel="noreferrer noopener">{s.title}</a> : s.title}</td><td>{s.date_text}</td><td>{s.institution}</td></tr>
          ))}</tbody>
        </table>
      </section>
    </div>
  );
}
