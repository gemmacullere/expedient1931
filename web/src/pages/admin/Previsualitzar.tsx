import { useState } from "react";
import { rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import type { Missio, ResultatActivitat } from "../../lib/tipus.ts";
import ReproductorMissio from "../../components/ReproductorMissio.tsx";
import { Avis, Carregant, Titol } from "../../components/ui.tsx";

type PQ = { id: string; stem: string; review_topic: string | null; options: { key: string; text: string }[]; correct: string };

/** Mode previsualització: mostra el que veu l'alumnat sense crear progrés ni intents. */
export default function Previsualitzar() {
  const [m, setM] = useState<Missio | null>(null);
  const [qs, setQs] = useState<PQ[] | null>(null);
  const [carregant, setCarregant] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const obre = async (id: number) => {
    setCarregant(true); setError(null); setQs(null);
    try { setM(await rpc<Missio>("admin_preview_mission", { p_mission_id: id })); } catch (e) { setError(missatge(e)); } finally { setCarregant(false); }
  };
  const test = async (scope: "missio" | "final", id: number | null) => {
    setCarregant(true); setError(null); setM(null);
    try { setQs(await rpc<PQ[]>("admin_preview_quiz", { p_scope: scope, p_mission_id: id })); } catch (e) { setError(missatge(e)); } finally { setCarregant(false); }
  };
  return (
    <div>
      <Titol petit="Sense contaminar dades de l'alumnat">Previsualització</Titol>
      <div className="flex flex-wrap gap-2 mb-2">{[1, 2, 3, 4, 5, 6].map((i) => <button key={i} className="btn btn-secundari text-sm" onClick={() => obre(i)}>Missió {i}</button>)}</div>
      <div className="flex flex-wrap gap-2 mb-6">{[1, 2, 3, 4, 5, 6].map((i) => <button key={i} className="btn btn-secundari text-sm" onClick={() => test("missio", i)}>Test M{i}</button>)}
        <button className="btn btn-secundari text-sm" onClick={() => test("final", null)}>Test final</button></div>
      {error && <Avis>{error}</Avis>}
      {carregant && <Carregant />}
      {m && <>
        <Avis tipus="info">Previsualització de la missió {m.id}: les activitats es corregeixen però no es desa res. Totes les missions es mostren desbloquejades.</Avis>
        <ReproductorMissio key={m.id} missio={m} previsualitzacio
          corregeix={(id, r) => rpc<ResultatActivitat>("admin_preview_activity", { p_activity_id: id, p_response: r })} />
      </>}
      {qs && <>
        <Avis tipus="info">Ordre aleatori, tal com el veurà l'alumnat. La resposta correcta (✓) només es mostra en aquest panell.</Avis>
        <ol className="space-y-3">{qs.map((q, i) => (
          <li key={q.id} className="fitxa p-4"><p className="font-bold">{i + 1}. {q.stem} <span className="text-xs text-ink-2">({q.id})</span></p>
            <ul>{q.options.map((o, j) => <li key={o.key} className={o.key === q.correct ? "text-ok font-bold" : ""}>{String.fromCharCode(65 + j)}) {o.text}{o.key === q.correct ? " ✓" : ""}</li>)}</ul></li>
        ))}</ol>
      </>}
    </div>
  );
}
