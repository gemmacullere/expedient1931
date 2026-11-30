import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import { calculaQualificacio, fmt2 } from "../../lib/notes.ts";
import { dataHora } from "../../lib/dates.ts";
import { nomComplet } from "../../lib/ordenacio.ts";
import { Avis, Carregant, Modal, Titol } from "../../components/ui.tsx";

type Intent = { id: string; quiz_type: string; mission_id: number | null; number: number; status: string; started_at: string; submitted_at: string | null;
  score: number | null; correct: number | null; unanswered: number | null; total: number; counts_for_grade: boolean; annulled_reason: string | null;
  questions: { position: number; question_id: string; version: number; stem: string; selected: string | null; correct: string; is_correct: boolean | null }[] };
type D = {
  student: { id: string; first_name: string; last_name1: string; last_name2: string; email: string; class_id: string; active: boolean; first_access_at: string | null; last_activity_at: string | null };
  activities_done: number; activities_total: number;
  missions: { mission_id: number; status: string; unlocked_at: string | null; activities_completed_at: string | null; passed_at: string | null; activities_done: number; activities_total: number }[] | null;
  attempts: Intent[]; final_authorizations: { id: number; reason: string; created_at: string; used_attempt_id: string | null }[];
};
type Accio = { titol: string; text: string; fn: string; args: Record<string, unknown> } | null;
const ESTATS: Record<string, string> = { bloquejada: "Bloquejada", disponible: "Disponible", activitats_completades: "Activitats completades", superada: "Superada",
  en_curs: "En curs", superat: "Superat", no_superat: "No superat", anullat: "Anul·lat", lliurat: "Lliurat" };

export default function FitxaAlumne() {
  const { id } = useParams();
  const [d, setD] = useState<D | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [accio, setAccio] = useState<Accio>(null);
  const [motiu, setMotiu] = useState("");
  const [obert, setObert] = useState<string | null>(null);
  const carrega = useCallback(() => rpc<D>("admin_student_detail", { p_student_id: id }).then(setD).catch((e) => setError(missatge(e))), [id]);
  useEffect(() => { carrega(); }, [carrega]);
  if (!d) return error ? <Avis>{error}</Avis> : <Carregant />;

  const executa = async () => {
    if (!accio) return;
    setError(null); setOk(null);
    try { await rpc(accio.fn, { ...accio.args, p_reason: motiu }); setOk(`${accio.titol}: fet.`); setAccio(null); setMotiu(""); carrega(); }
    catch (e) { setError(missatge(e)); }
  };
  const demana = (a: NonNullable<Accio>) => { setMotiu(""); setAccio(a); };
  const comptables = d.attempts.filter((a) => a.counts_for_grade);
  const notaM = [1, 2, 3, 4, 5, 6].map((m) => comptables.find((a) => a.quiz_type === "missio" && a.mission_id === m)?.score ?? null);
  const fin = comptables.find((a) => a.quiz_type === "final");
  const q = calculaQualificacio(notaM.map((n) => n === null ? null : Number(n)), fin ? Number(fin.score) : null);

  return (
    <div>
      <p><Link to="/admin/alumnes" className="underline">← Alumnat</Link></p>
      <Titol petit={`4t d'ESO ${d.student.class_id} · ${d.student.active ? "actiu" : "desactivat"}`}>{nomComplet(d.student)}</Titol>
      <p className="text-ink-2 mb-4">{d.student.email} · Primer accés: {dataHora(d.student.first_access_at)} · Darrera activitat: {dataHora(d.student.last_activity_at)} · Activitats obligatòries: {d.activities_done}/{d.activities_total}</p>
      {error && <Avis>{error}</Avis>}{ok && <Avis tipus="ok">{ok}</Avis>}

      <section className="grid md:grid-cols-4 gap-3 mb-6">
        <div className="fitxa p-4"><p className="text-sm">Mitjana missions (1r intent)</p><p className="text-2xl font-display">{fmt2(q.mitjanaMissions)}</p></div>
        <div className="fitxa p-4"><p className="text-sm">Test final</p><p className="text-2xl font-display">{fmt2(q.finalSobre10)}</p></div>
        <div className="fitxa p-4 border-2 !border-sepia"><p className="text-sm">Qualificació</p><p className="text-2xl font-display">{fmt2(q.nota)}</p><p className="text-xs">{q.completa ? "Definitiva" : `Pendent (${q.pendents} proves)`}</p></div>
        <div className="fitxa p-4 flex flex-col gap-2">
          <button className="btn btn-secundari text-sm" onClick={() => demana({ titol: "Autoritzar un nou intent del test final", text: "L'intent original es conserva. Cal un motiu.", fn: "admin_authorize_final_retry", args: { p_student_id: id } })}>Autoritza nou intent final</button>
          <button className="btn btn-perill text-sm" onClick={() => demana({ titol: "Reiniciar el progrés", text: "S'esborra el progrés d'activitats i missions. Els intents es conserven com a anul·lats i deixen de comptar.", fn: "admin_reset_student", args: { p_student_id: id } })}>Reinicia el progrés</button>
        </div>
      </section>

      <h2 className="text-2xl mb-2">Missions</h2>
      <table className="taula fitxa mb-6">
        <thead><tr><th>Missió</th><th>Estat</th><th>Activitats</th><th>Superada</th><th>Nota 1r intent</th><th><span className="sr-only">Accions</span></th></tr></thead>
        <tbody>{(d.missions ?? []).map((m) => (
          <tr key={m.mission_id}><td>{m.mission_id}</td><td>{ESTATS[m.status]}</td><td>{m.activities_done}/{m.activities_total}</td><td>{dataHora(m.passed_at)}</td><td>{fmt2(notaM[m.mission_id - 1])}</td>
            <td className="text-sm">
              {m.status === "bloquejada" && <button className="underline mr-2" onClick={() => demana({ titol: `Desbloquejar la missió ${m.mission_id}`, text: "Desbloqueig excepcional (queda registrat).", fn: "admin_unlock_mission", args: { p_student_id: id, p_mission_id: m.mission_id, p_mode: "desbloquejar" } })}>Desbloqueja</button>}
              {(m.status === "bloquejada" || m.status === "disponible") && <button className="underline" onClick={() => demana({ titol: `Permetre el test de la missió ${m.mission_id}`, text: "Marca les activitats com a completades perquè pugui fer el test.", fn: "admin_unlock_mission", args: { p_student_id: id, p_mission_id: m.mission_id, p_mode: "activitats_completades" } })}>Obre el test</button>}
            </td></tr>
        ))}</tbody>
      </table>

      <h2 className="text-2xl mb-2">Historial d'intents</h2>
      {d.attempts.length === 0 ? <p className="text-ink-2">Encara no hi ha cap intent.</p> : (
        <ul className="space-y-2">{d.attempts.map((a) => (
          <li key={a.id} className="fitxa p-3">
            <div className="flex flex-wrap gap-3 items-center justify-between">
              <p><strong>{a.quiz_type === "final" ? "Test final" : `Missió ${a.mission_id}`} · intent {a.number}</strong> · {ESTATS[a.status]} · nota {fmt2(a.score)} ({a.correct ?? 0}/{a.total}, en blanc {a.unanswered ?? 0})
                {a.counts_for_grade && <span className="segell text-ok text-xs ml-2">Compta</span>}
                <span className="text-sm text-ink-2"> · lliurat {dataHora(a.submitted_at)}</span>{a.annulled_reason && <span className="text-sm text-stamp"> · {a.annulled_reason}</span>}</p>
              <span className="flex gap-3 text-sm">
                <button className="underline" aria-expanded={obert === a.id} onClick={() => setObert(obert === a.id ? null : a.id)}>{obert === a.id ? "Amaga respostes" : "Respostes"}</button>
                {a.status !== "anullat" && <button className="underline text-stamp" onClick={() => demana({ titol: "Anul·lar l'intent", text: "L'intent es conserva com a evidència però deixa de comptar.", fn: "admin_annul_attempt", args: { p_attempt_id: a.id } })}>Anul·la</button>}
              </span>
            </div>
            {obert === a.id && (
              <table className="taula mt-2 text-sm">
                <thead><tr><th>#</th><th>Pregunta (versió)</th><th>Resposta</th><th>Correcta</th><th>Resultat</th></tr></thead>
                <tbody>{(a.questions ?? []).map((x) => (
                  <tr key={x.position}><td>{x.position}</td><td>{x.question_id} v{x.version}: {x.stem}</td><td>{x.selected ?? "—"}</td><td>{x.correct}</td>
                    <td>{x.is_correct === null ? (a.status === "en_curs" ? "—" : "En blanc") : x.is_correct ? "✓" : "✗"}</td></tr>
                ))}</tbody>
              </table>
            )}
          </li>
        ))}</ul>
      )}
      {d.final_authorizations.length > 0 && <>
        <h2 className="text-xl mt-6 mb-2">Autoritzacions excepcionals del test final</h2>
        <ul className="list-disc pl-6">{d.final_authorizations.map((f) => <li key={f.id}>{dataHora(f.created_at)}: {f.reason} {f.used_attempt_id ? "(utilitzada)" : "(pendent)"}</li>)}</ul>
      </>}

      <Modal obert={Boolean(accio)} titol={accio?.titol ?? ""} onTanca={() => setAccio(null)}
        peu={<><button className="btn btn-secundari" onClick={() => setAccio(null)}>Cancel·la</button><button className="btn btn-primari" disabled={motiu.trim().length < 5} onClick={executa}>Confirma</button></>}>
        <p className="mb-3">{accio?.text}</p>
        <label htmlFor="motiu" className="etiqueta">Motiu (obligatori, queda al registre)</label>
        <textarea id="motiu" className="camp" value={motiu} onChange={(e) => setMotiu(e.target.value)} maxLength={500} />
      </Modal>
    </div>
  );
}
