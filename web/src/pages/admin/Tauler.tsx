import { useEffect, useState } from "react";
import { rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import { fmt2 } from "../../lib/notes.ts";
import { dataHora } from "../../lib/dates.ts";
import { Avis, Carregant, Titol } from "../../components/ui.tsx";
import { GraficBarres } from "../../components/GraficBarres.tsx";

type D = {
  total_students: number; by_class: Record<string, number>; active_students: number; started: number;
  with_pending_missions: number; completed_missions: number; final_done: number; last_activity: string | null;
  missions: { mission_id: number; title: string; passed: number; pass_rate: number | null; avg_first: number | null; attempts: number }[];
  final_avg: number | null; final_pass_rate: number | null; global_avg: number | null;
};

export function FiltreClasse({ valor, onCanvi, totes = true }: { valor: string; onCanvi: (v: string) => void; totes?: boolean }) {
  return (
    <div role="group" aria-label="Filtra per classe" className="flex flex-wrap gap-1">
      {[...(totes ? [["", "Totes"]] : []), ["A", "4t A"], ["B", "4t B"], ["C", "4t C"]].map(([v, t]) => (
        <button key={v} aria-pressed={valor === v} onClick={() => onCanvi(v)} className={`btn !min-h-[38px] text-sm ${valor === v ? "btn-primari" : "btn-secundari"}`}>{t}</button>
      ))}
    </div>
  );
}

export default function TaulerAdmin() {
  const [classe, setClasse] = useState("");
  const [d, setD] = useState<D | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { setD(null); rpc<D>("admin_dashboard", { p_class_id: classe || null }).then(setD).catch((e) => setError(missatge(e))); }, [classe]);
  const kpi = (t: string, v: string | number, s?: string) => (
    <div className="fitxa p-4"><p className="text-sm text-ink-2">{t}</p><p className="text-3xl font-display">{v}</p>{s && <p className="text-xs text-ink-2">{s}</p>}</div>
  );
  return (
    <div>
      <Titol petit="Administració">Quadre de comandament</Titol>
      <div className="mb-6"><FiltreClasse valor={classe} onCanvi={setClasse} /></div>
      {error && <Avis>{error}</Avis>}
      {!d ? <Carregant /> : (<>
        <div className="grid sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-6">
          {kpi("Alumnes", d.total_students, `A: ${d.by_class.A ?? 0} · B: ${d.by_class.B ?? 0} · C: ${d.by_class.C ?? 0}${classe ? " (total centre)" : ""}`)}
          {kpi("Han començat", d.started, `${d.active_students} comptes actius`)}
          {kpi("Amb missions pendents", d.with_pending_missions)}
          {kpi("Sis missions superades", d.completed_missions)}
          {kpi("Test final lliurat", d.final_done)}
          {kpi("Mitjana del test final", fmt2(d.final_avg), d.final_pass_rate !== null ? `${fmt2(d.final_pass_rate)} % superat` : undefined)}
          {kpi("Mitjana global (definitiva)", fmt2(d.global_avg), "Només alumnes amb totes les proves")}
          {kpi("Darrera activitat", dataHora(d.last_activity))}
        </div>
        <div className="grid xl:grid-cols-2 gap-4">
          <GraficBarres titol="Percentatge d'alumnes que han superat cada missió (dels que han començat)" unitat="%" max={100} decimals={1}
            series={d.missions.map((m) => ({ label: `M${m.mission_id}. ${m.title}`, value: m.pass_rate === null ? null : Number(m.pass_rate) }))} />
          <GraficBarres titol="Nota mitjana del primer intent per missió" unitat="punts sobre 10" max={10}
            series={d.missions.map((m) => ({ label: `M${m.mission_id}. ${m.title}`, value: m.avg_first === null ? null : Number(m.avg_first) }))} />
        </div>
        <table className="taula fitxa mt-6">
          <caption className="text-left font-bold p-2">Detall per missió</caption>
          <thead><tr><th>Missió</th><th>Superada per</th><th>% superació</th><th>Mitjana 1r intent</th><th>Intents lliurats</th></tr></thead>
          <tbody>{d.missions.map((m) => (
            <tr key={m.mission_id}><td>{m.mission_id}. {m.title}</td><td>{m.passed}</td><td>{m.pass_rate === null ? "—" : fmt2(m.pass_rate) + " %"}</td><td>{fmt2(m.avg_first)}</td><td>{m.attempts}</td></tr>
          ))}</tbody>
        </table>
      </>)}
    </div>
  );
}
