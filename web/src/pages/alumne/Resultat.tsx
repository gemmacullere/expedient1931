import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import { fmt2 } from "../../lib/notes.ts";
import type { ResultatIntent } from "../../lib/tipus.ts";
import { Avis, Carregant, Titol } from "../../components/ui.tsx";
import { useAlumne } from "../../context/Alumne.tsx";

export default function Resultat() {
  const { intent } = useParams();
  const nav = useNavigate();
  const { estat, refresca } = useAlumne();
  const [r, setR] = useState<ResultatIntent | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reintentant, setReintentant] = useState(false);
  useEffect(() => { rpc<ResultatIntent>("get_attempt_result", { p_attempt_id: intent }).then(setR).catch((e) => setError(missatge(e))); }, [intent]);
  if (error) return <Avis>{error}</Avis>;
  if (!r) return <Carregant />;

  if (r.pending_publication) {
    return (
      <div className="max-w-2xl">
        <Titol petit="Test final">Test lliurat correctament</Titol>
        <Avis tipus="ok">Les teves respostes s'han desat i corregit al servidor.</Avis>
        <p className="lectura">La professora publicarà els resultats més endavant. Quan ho faci, els podràs consultar a «El meu espai».</p>
        <Link className="btn btn-primari mt-6" to="/completat">Continua</Link>
      </div>
    );
  }
  const final = r.quiz_type === "final";
  const seguent = !final && r.passed && r.mission_id && r.mission_id < 6 ? r.mission_id + 1 : null;
  const reintenta = async () => {
    setReintentant(true);
    try { const id = await rpc<string>("start_quiz", { p_mission_id: r.mission_id }); await refresca(); nav(`/test/${id}`); }
    catch (e) { setError(missatge(e)); } finally { setReintentant(false); }
  };
  const totesSuperades = estat?.missions?.every((m) => m.status === "superada");

  return (
    <div className="max-w-3xl">
      <Titol petit={final ? "Resultat del test final" : `Resultat · Missió ${r.mission_id} · Intent ${r.attempt_number}`}>
        {r.passed ? (final ? "Test final superat" : "Missió superada!") : (final ? "Test final no superat" : "Encara no l'has superat")}
      </Titol>
      <div className="grid sm:grid-cols-4 gap-3 mb-6">
        <div className="fitxa p-4 text-center"><p className="text-sm">Nota</p><p className="text-3xl font-display">{fmt2(r.score)}</p></div>
        <div className="fitxa p-4 text-center"><p className="text-sm">Encerts</p><p className="text-3xl font-display text-ok">{r.correct}</p></div>
        <div className="fitxa p-4 text-center"><p className="text-sm">Errors</p><p className="text-3xl font-display text-stamp">{r.incorrect}</p></div>
        <div className="fitxa p-4 text-center"><p className="text-sm">En blanc</p><p className="text-3xl font-display">{r.unanswered}</p></div>
      </div>
      <p className="mb-2">Calia un {fmt2(r.pass_threshold)} per superar-lo.
        {" "}{r.counts_for_grade ? <strong>Aquest és el primer intent completat i és el que compta per a la qualificació.</strong> : "Aquest intent no compta per a la qualificació (ja hi compta el primer), però serveix per desbloquejar l'expedient."}</p>

      {(r.wrong ?? []).length > 0 && (
        <section className="mt-6">
          <h2 className="text-2xl mb-2">Preguntes per revisar</h2>
          <p className="text-ink-2 mb-3">Aquí tens les preguntes que no has encertat i la resposta que vas triar. La resposta correcta l'has de trobar tu: repassa els temes indicats.</p>
          <ol className="space-y-3">
            {r.wrong!.map((w) => (
              <li key={w.position} className="fitxa p-4">
                <p className="font-bold">{w.stem}</p>
                <p className="mt-1">{w.selected_text ? <>Vas respondre: <em>{w.selected_text}</em></> : <em>No vas respondre aquesta pregunta.</em>}</p>
                {w.review_topic && <p className="text-sm text-sepia mt-1">Tema per repassar: {w.review_topic}</p>}
              </li>
            ))}
          </ol>
        </section>
      )}
      {error && <Avis>{error}</Avis>}
      <div className="flex flex-wrap gap-3 mt-8">
        {!final && !r.passed && <>
          <Link className="btn btn-secundari" to={`/missio/${r.mission_id}`}>Repassa la missió</Link>
          <button className="btn btn-primari" onClick={reintenta} disabled={reintentant}>{reintentant ? "Preparant…" : "Fes un altre intent"}</button>
        </>}
        {seguent && <Link className="btn btn-primari" to={`/missio/${seguent}`}>Obre l'expedient {seguent}</Link>}
        {!final && r.passed && r.mission_id === 6 && <Link className="btn btn-primari" to={totesSuperades ? "/final" : "/tauler"}>Cap al test final</Link>}
        {final && <Link className="btn btn-primari" to="/completat">Expedient completat</Link>}
        <Link className="btn btn-secundari" to="/tauler">Tauler</Link>
      </div>
    </div>
  );
}
