import { useEffect, useMemo, useState } from "react";
import { rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import { Avis, Carregant, Modal, Titol } from "../../components/ui.tsx";

type P = { id: string; scope: "missio" | "final"; mission_id: number; version: number; active: boolean; stem: string; review_topic: string | null;
  options: { key: string; text: string }[]; correct: string; answered: boolean };

export default function Preguntes() {
  const [ps, setPs] = useState<P[] | null>(null);
  const [filtre, setFiltre] = useState("1");
  const [edita, setEdita] = useState<(P & { opts: Record<string, string> }) | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const carrega = () => rpc<P[]>("admin_list_questions").then(setPs).catch((e) => setError(missatge(e)));
  useEffect(() => { carrega(); }, []);
  const llista = useMemo(() => (ps ?? []).filter((p) => filtre === "final" ? p.scope === "final" : p.scope === "missio" && String(p.mission_id) === filtre), [ps, filtre]);

  const desa = async () => {
    if (!edita) return;
    setError(null);
    try {
      const v = await rpc<number>("admin_save_question", { p_question_id: edita.id, p_stem: edita.stem, p_review_topic: edita.review_topic ?? "", p_options: edita.opts, p_correct: edita.correct });
      setOk(`${edita.id}: desada com a versió ${v}. Els intents ja fets conserven la versió anterior.`); setEdita(null); carrega();
    } catch (e) { setError(missatge(e)); }
  };

  return (
    <div>
      <Titol petit="Banc de preguntes">Preguntes dels tests</Titol>
      <p className="mb-3 text-ink-2">Aquestes dades (incloses les respostes correctes) només es carreguen des del servidor per a l'administració. Cada edició crea una versió nova: les notes ja lliurades no canvien.</p>
      <div role="group" aria-label="Filtra" className="flex flex-wrap gap-1 mb-4">
        {["1", "2", "3", "4", "5", "6", "final"].map((f) => (
          <button key={f} aria-pressed={filtre === f} className={`btn !min-h-[38px] text-sm ${filtre === f ? "btn-primari" : "btn-secundari"}`} onClick={() => setFiltre(f)}>{f === "final" ? "Test final" : `Missió ${f}`}</button>
        ))}
      </div>
      {error && <Avis>{error}</Avis>}{ok && <Avis tipus="ok">{ok}</Avis>}
      {!ps ? <Carregant /> : (
        <ol className="space-y-3">{llista.map((p) => (
          <li key={p.id} className="fitxa p-4">
            <div className="flex flex-wrap justify-between gap-2">
              <p className="font-bold">{p.id} <span className="text-sm font-normal text-ink-2">· versió {p.version}{p.scope === "final" ? ` · missió ${p.mission_id}` : ""}{p.answered ? " · ja té respostes" : ""}</span></p>
              <button className="underline text-sepia" onClick={() => setEdita({ ...p, opts: Object.fromEntries(p.options.map((o) => [o.key, o.text])) })}>Edita</button>
            </div>
            <p className="lectura">{p.stem}</p>
            <ul className="mt-1">{p.options.map((o) => <li key={o.key} className={o.key === p.correct ? "font-bold text-ok" : ""}>{o.key}) {o.text}{o.key === p.correct ? " ✓" : ""}</li>)}</ul>
            {p.review_topic && <p className="text-sm text-ink-2 mt-1">Tema de repàs: {p.review_topic}</p>}
          </li>
        ))}</ol>
      )}
      <Modal obert={Boolean(edita)} titol={`Edita ${edita?.id ?? ""}`} onTanca={() => setEdita(null)}
        peu={<><button className="btn btn-secundari" onClick={() => setEdita(null)}>Cancel·la</button><button className="btn btn-primari" onClick={desa}>Desa com a versió nova</button></>}>
        {edita && <div className="space-y-3">
          {edita.answered && <Avis tipus="alerta">Aquesta pregunta ja s'ha respost. Es crearà una versió nova per als intents futurs; els intents ja fets no canvien.</Avis>}
          <div><label className="etiqueta" htmlFor="pst">Enunciat</label><textarea id="pst" className="camp" value={edita.stem} onChange={(e) => setEdita({ ...edita, stem: e.target.value })} /></div>
          {["A", "B", "C", "D"].map((k) => (
            <div key={k} className="flex gap-2 items-center">
              <input type="radio" name="correcta" aria-label={`L'opció ${k} és la correcta`} checked={edita.correct === k} onChange={() => setEdita({ ...edita, correct: k })} />
              <label className="sr-only" htmlFor={`op-${k}`}>Opció {k}</label>
              <input id={`op-${k}`} className="camp" value={edita.opts[k] ?? ""} onChange={(e) => setEdita({ ...edita, opts: { ...edita.opts, [k]: e.target.value } })} />
            </div>
          ))}
          <p className="text-xs text-ink-2">Marca el botó rodó de l'opció correcta.</p>
          <div><label className="etiqueta" htmlFor="ptr">Tema de repàs (es mostra a l'alumne si falla)</label><input id="ptr" className="camp" value={edita.review_topic ?? ""} onChange={(e) => setEdita({ ...edita, review_topic: e.target.value })} /></div>
        </div>}
      </Modal>
    </div>
  );
}
