import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import { fmt2 } from "../../lib/notes.ts";
import { dataHora } from "../../lib/dates.ts";
import { useAlumne } from "../../context/Alumne.tsx";
import { Avis, Carregant, Titol } from "../../components/ui.tsx";

type IntentR = { id: string; number: number; score: number | null; status: string; submitted_at: string; counts_for_grade: boolean };
type R = {
  missions: { mission_id: number; title: string; status: string; first_score: number | null; attempts: IntentR[] }[];
  missions_average: number | null; final: { published: boolean; submitted?: boolean; attempts?: IntentR[] };
  final_score: number | null; academic_grade: number | null;
};
const ESTAT: Record<string, string> = { superat: "Superat", no_superat: "No superat", anullat: "Anul·lat", lliurat: "Lliurat" };

export default function Espai() {
  const { estat } = useAlumne();
  const [r, setR] = useState<R | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { rpc<R>("get_my_results").then(setR).catch((e) => setError(missatge(e))); }, []);
  if (error) return <Avis>{error}</Avis>;
  if (!r || !estat) return <Carregant />;
  const s = estat.student;
  return (
    <div>
      <Titol petit="Espai personal">{s.first_name} {s.last_name1} {s.last_name2} · 4t d'ESO {s.class_id}</Titol>
      <section className="grid md:grid-cols-3 gap-3 mb-8">
        <div className="fitxa p-4"><p className="text-sm">Mitjana de missions (primers intents)</p><p className="text-3xl font-display">{fmt2(r.missions_average)}</p></div>
        <div className="fitxa p-4"><p className="text-sm">Test final</p><p className="text-3xl font-display">{r.final.published ? fmt2(r.final_score) : r.final.submitted ? "Lliurat" : "—"}</p>
          {!r.final.published && r.final.submitted && <p className="text-xs text-ink-2">Pendent de publicació</p>}</div>
        <div className="fitxa p-4 border-2 !border-sepia"><p className="text-sm">Qualificació de l'expedient</p><p className="text-3xl font-display">{fmt2(r.academic_grade)}</p>
          <p className="text-xs text-ink-2">{r.academic_grade === null ? "No hi ha nota definitiva fins que no s'hagin fet totes les proves." : "Missions × 0,40 + final × 0,60"}</p></div>
      </section>
      <h2 className="text-2xl mb-3">Historial de tests</h2>
      <div className="overflow-x-auto">
        <table className="taula fitxa">
          <thead><tr><th>Missió</th><th>Estat</th><th>Nota que compta</th><th>Intents</th></tr></thead>
          <tbody>{r.missions.map((m) => (
            <tr key={m.mission_id}>
              <td>{m.mission_id}. {m.title}</td>
              <td>{m.status === "superada" ? "Superada" : m.status === "bloquejada" ? "Bloquejada" : "En curs"}</td>
              <td>{fmt2(m.first_score)}</td>
              <td>{m.attempts.length === 0 ? "—" : (
                <ul>{m.attempts.map((a) => (
                  <li key={a.id}><Link className="underline text-sepia" to={`/resultat/${a.id}`}>Intent {a.number}</Link>: {fmt2(a.score)} · {ESTAT[a.status] ?? a.status}{a.counts_for_grade ? " · compta per a la nota" : ""} <span className="text-xs text-ink-2">({dataHora(a.submitted_at)})</span></li>
                ))}</ul>)}</td>
            </tr>
          ))}
          {(r.final.attempts ?? []).map((a) => (
            <tr key={a.id}><td>Test final</td><td>{ESTAT[a.status] ?? a.status}</td><td>{a.counts_for_grade ? fmt2(a.score) : "—"}</td>
              <td><Link className="underline text-sepia" to={`/resultat/${a.id}`}>Intent {a.number}</Link> <span className="text-xs text-ink-2">({dataHora(a.submitted_at)})</span></td></tr>
          ))}</tbody>
        </table>
      </div>
      <p className="mt-6 text-sm"><Link className="underline" to="/avaluacio">Com es calcula la nota</Link> · <Link className="underline" to="/privacitat">Les teves dades</Link></p>
    </div>
  );
}
