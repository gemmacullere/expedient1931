import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { rpc } from "../../lib/api.ts";
import { AppError, missatge } from "../../lib/errors.ts";
import type { Intent } from "../../lib/tipus.ts";
import { Avis, Carregant, Modal } from "../../components/ui.tsx";
import { useAlumne } from "../../context/Alumne.tsx";

export default function Test() {
  const { intent: idIntent } = useParams();
  const nav = useNavigate();
  const { refresca } = useAlumne();
  const [intent, setIntent] = useState<Intent | null>(null);
  const [respostes, setRespostes] = useState<Record<number, number>>({});
  const [actual, setActual] = useState(0);
  const [revisio, setRevisio] = useState(false);
  const [confirma, setConfirma] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [desant, setDesant] = useState<number | null>(null);
  const [lliurant, setLliurant] = useState(false);
  const titolRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    rpc<Intent>("get_attempt", { p_attempt_id: idIntent }).then((i) => {
      setIntent(i);
      const r: Record<number, number> = {};
      i.questions.forEach((q) => { if (q.selected) r[q.question_version_id] = q.selected; });
      setRespostes(r);
      const primeraBuida = i.questions.findIndex((q) => !q.selected);
      setActual(primeraBuida === -1 ? 0 : primeraBuida);
    }).catch((e) => {
      if (e instanceof AppError && e.code === "INTENT_LLIURAT") nav(`/resultat/${idIntent}`, { replace: true });
      else setError(missatge(e));
    });
  }, [idIntent, nav]);
  useEffect(() => { titolRef.current?.focus(); }, [actual, revisio]);

  if (error && !intent) return <Avis>{error}</Avis>;
  if (!intent) return <Carregant text="Preparant les preguntes…" />;
  const q = intent.questions[actual];
  const final = intent.quiz_type === "final";
  const respostes_n = Object.keys(respostes).length;
  const buides = intent.questions.filter((x) => !respostes[x.question_version_id]);

  const tria = async (qv: number, opcio: number) => {
    const abans = respostes[qv];
    setRespostes((r) => ({ ...r, [qv]: opcio })); setDesant(qv); setError(null);
    try { await rpc("save_answer", { p_attempt_id: intent.id, p_question_version_id: qv, p_option_id: opcio }); }
    catch (e) {
      setRespostes((r) => { const n = { ...r }; if (abans) n[qv] = abans; else delete n[qv]; return n; });
      setError(missatge(e));
    } finally { setDesant(null); }
  };
  const lliura = async () => {
    setLliurant(true); setError(null);
    try {
      await rpc("submit_attempt", { p_attempt_id: intent.id });
      await refresca();
      nav(`/resultat/${intent.id}`, { replace: true });
    } catch (e) { setError(missatge(e)); setConfirma(false); }
    finally { setLliurant(false); }
  };

  return (
    <div className="max-w-3xl mx-auto">
      <p className="font-display text-sepia uppercase tracking-widest text-sm">
        {final ? "Test final de l'expedient" : `Test de la missió ${intent.mission_id}`} · Intent {intent.attempt_number}
        {!final && intent.first_attempt && " · Aquest és l'intent que compta per a la nota"}
      </p>

      {!revisio ? (
        <>
          <h1 ref={titolRef} tabIndex={-1} className="text-2xl mt-2 mb-4">Pregunta {actual + 1} de {intent.total}</h1>
          <fieldset className="fitxa p-5">
            <legend className="sr-only">Pregunta {actual + 1}</legend>
            <p className="lectura text-lg mb-4">{q.stem}</p>
            <div className="space-y-2">
              {q.options.map((o, i) => {
                const marcada = respostes[q.question_version_id] === o.id;
                return (
                  <label key={o.id} className={`flex gap-3 items-start p-3 rounded border-2 cursor-pointer ${marcada ? "border-sepia bg-paper" : "border-line bg-white hover:border-sepia"}`}>
                    <input type="radio" name={`q-${q.question_version_id}`} className="mt-1.5 h-4 w-4 accent-[#7a3e1d]" checked={marcada}
                      onChange={() => tria(q.question_version_id, o.id)} />
                    <span><span className="font-display text-sepia mr-2">{String.fromCharCode(65 + i)})</span>{o.text}</span>
                  </label>
                );
              })}
            </div>
            <p className="text-xs text-ink-2 mt-2" aria-live="polite">{desant === q.question_version_id ? "Desant la resposta…" : respostes[q.question_version_id] ? "Resposta desada" : ""}</p>
          </fieldset>
          {error && <Avis>{error}</Avis>}
          <div className="flex flex-wrap justify-between gap-2 mt-4">
            <button className="btn btn-secundari" disabled={actual === 0} onClick={() => setActual(actual - 1)}>← Anterior</button>
            {actual < intent.total - 1
              ? <button className="btn btn-primari" onClick={() => setActual(actual + 1)}>Següent →</button>
              : <button className="btn btn-primari" onClick={() => setRevisio(true)}>Revisa i lliura</button>}
          </div>
          <nav aria-label="Salta a una pregunta" className="mt-6">
            <p className="text-sm mb-2">Respostes: {respostes_n}/{intent.total}</p>
            <ol className="flex flex-wrap gap-1">
              {intent.questions.map((x, i) => (
                <li key={x.question_version_id}>
                  <button onClick={() => setActual(i)} aria-current={i === actual ? "true" : undefined}
                    aria-label={`Pregunta ${i + 1}${respostes[x.question_version_id] ? ", resposta" : ", sense resposta"}`}
                    className={`w-10 h-10 rounded border-2 font-bold ${i === actual ? "border-ink" : "border-line"} ${respostes[x.question_version_id] ? "bg-sepia text-white" : "bg-white"}`}>{i + 1}</button>
                </li>
              ))}
            </ol>
          </nav>
        </>
      ) : (
        <>
          <h1 ref={titolRef} tabIndex={-1} className="text-2xl mt-2 mb-4">Revisió abans de lliurar</h1>
          {buides.length > 0
            ? <Avis tipus="alerta">Tens {buides.length} {buides.length === 1 ? "pregunta" : "preguntes"} sense resposta. Les preguntes en blanc compten com a no encertades.</Avis>
            : <Avis tipus="ok">Has respost totes les preguntes.</Avis>}
          <ol className="space-y-2">
            {intent.questions.map((x, i) => {
              const o = x.options.find((op) => op.id === respostes[x.question_version_id]);
              return (
                <li key={x.question_version_id} className="fitxa p-3 flex flex-wrap gap-2 justify-between items-start">
                  <div className="flex-1 min-w-[14rem]">
                    <p className="font-bold">{i + 1}. {x.stem}</p>
                    <p className={o ? "text-ink-2" : "text-stamp font-bold"}>{o ? `La teva resposta: ${o.text}` : "Sense resposta"}</p>
                  </div>
                  <button className="btn btn-secundari !min-h-[40px] text-sm" onClick={() => { setRevisio(false); setActual(i); }}>Canvia</button>
                </li>
              );
            })}
          </ol>
          {error && <Avis>{error}</Avis>}
          <div className="flex flex-wrap justify-between gap-2 mt-6">
            <button className="btn btn-secundari" onClick={() => setRevisio(false)}>← Torna a les preguntes</button>
            <button className="btn btn-primari" onClick={() => setConfirma(true)}>Lliura el test</button>
          </div>
        </>
      )}

      <Modal obert={confirma} titol="Vols lliurar el test?" onTanca={() => setConfirma(false)}
        peu={<>
          <button className="btn btn-secundari" onClick={() => setConfirma(false)} disabled={lliurant}>Encara no</button>
          <button className="btn btn-primari" onClick={lliura} disabled={lliurant}>{lliurant ? "Lliurant…" : "Sí, lliura'l"}</button>
        </>}>
        <p>Un cop lliurat no podràs canviar cap resposta.{final ? " El test final només té un intent." : ""}</p>
        {buides.length > 0 && <p className="mt-2 font-bold text-stamp">Queden {buides.length} preguntes sense resposta.</p>}
      </Modal>
    </div>
  );
}
