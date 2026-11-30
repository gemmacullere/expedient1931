import { useId, useState } from "react";
import type { Activitat as TActivitat, Font, ResultatActivitat } from "../lib/tipus.ts";
import { missatge } from "../lib/errors.ts";
import { Avis } from "../components/ui.tsx";
import type { Resposta } from "./comu.ts";
import Classificar from "./Classificar.tsx";
import Ordenar from "./Ordenar.tsx";
import Relacionar from "./Relacionar.tsx";
import Tria from "./Tria.tsx";
import Completar from "./Completar.tsx";

const COMPONENTS = { classificar: Classificar, ordenar: Ordenar, relacionar: Relacionar, tria: Tria, grafic: Tria, completar: Completar };
const NOM_TIPUS = { classificar: "Classificació", ordenar: "Ordenació cronològica", relacionar: "Relacions", tria: "Anàlisi de fonts", grafic: "Anàlisi de dades", completar: "Informe per completar" };

function claus(a: TActivitat): string[] {
  const p = a.payload;
  if (a.type === "tria" || a.type === "grafic") return (p.preguntes ?? []).map((x) => x.id);
  if (a.type === "relacionar") return (p.esquerra ?? []).map((x) => x.id);
  if (a.type === "completar") return Object.keys(p.buits ?? {});
  return (p.elements ?? []).map((x) => x.id);
}

/**
 * Embolcall comú de les activitats: enunciat, documents de referència, pistes progressives,
 * correcció al servidor, explicacions dels errors i repetició il·limitada.
 */
export default function Activitat({ activitat, fonts, corregeix, onCompletada, senseTitol }: {
  activitat: TActivitat; fonts: Font[]; senseTitol?: boolean;
  corregeix: (id: string, r: Resposta) => Promise<ResultatActivitat>;
  onCompletada?: (r: ResultatActivitat) => void;
}) {
  const idBase = useId().replace(/:/g, "");
  const [valor, setValor] = useState<Resposta>(activitat.last_response ?? {});
  const [resultat, setResultat] = useState<ResultatActivitat | null>(null);
  const [pistes, setPistes] = useState(0);
  const [enviant, setEnviant] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [completada, setCompletada] = useState(activitat.status === "completada");
  const C = COMPONENTS[activitat.type];
  const totes = claus(activitat);
  const falten = totes.filter((k) => !valor[k]).length;
  const llistaPistes = activitat.payload.pistes ?? [];
  const refs = (activitat.payload.fonts ?? []).map((id) => fonts.find((f) => f.id === id)).filter(Boolean) as Font[];

  const comprova = async () => {
    setEnviant(true); setError(null);
    try {
      const r = await corregeix(activitat.id, valor);
      setResultat(r);
      if (r.complete) { setCompletada(true); onCompletada?.(r); }
      else if (pistes === 0 && llistaPistes.length) setPistes(1); // primera pista automàtica després d'un error
    } catch (e) { setError(missatge(e)); }
    finally { setEnviant(false); }
  };
  const reintenta = () => {
    // Es conserven les respostes correctes; només es buiden les que cal revisar.
    if (resultat) {
      const n: Resposta = {};
      for (const k of totes) if (resultat.items[k] && valor[k]) n[k] = valor[k];
      if (activitat.type === "ordenar") setValor(valor); else setValor(n);
    }
    setResultat(null);
  };

  return (
    <section className="aparicio" aria-labelledby={`${idBase}-t`}>
      <div className="flex flex-wrap items-center gap-3 mb-2">
        <span className="segell text-sepia text-xs">{NOM_TIPUS[activitat.type]}</span>
        {!activitat.required && <span className="segell text-warn text-xs">Repte opcional</span>}
        {completada && <span className="segell text-ok text-xs">Resolta</span>}
      </div>
      {senseTitol ? <span id={`${idBase}-t`} className="sr-only">{activitat.title}</span> : <h2 id={`${idBase}-t`} className="text-2xl mb-2">{activitat.title}</h2>}
      <p className="lectura mb-4">{activitat.payload.enunciat}</p>

      {refs.length > 0 && (
        <details className="carpeta p-3 mb-4">
          <summary className="cursor-pointer font-bold text-sepia">Documents de referència ({refs.length})</summary>
          <ul className="mt-2 list-disc pl-6">{refs.map((f) => <li key={f.id}>{f.title}{f.date_text ? ` (${f.date_text})` : ""}. {f.context}</li>)}</ul>
        </details>
      )}

      <C payload={activitat.payload} valor={valor} onCanvi={(r) => { setValor(r); }} marques={resultat?.items ?? null}
        bloquejat={enviant || Boolean(resultat)} idBase={idBase} />

      {resultat && (
        <div aria-live="polite">
          {resultat.complete ? (
            <Avis tipus="ok"><strong>Molt bé! Totes les respostes són correctes ({resultat.correct}/{resultat.total}).</strong>{resultat.preview ? " (Previsualització: no s'ha desat res.)" : ""}</Avis>
          ) : (
            <Avis tipus="alerta">
              <p><strong>Has encertat {resultat.correct} de {resultat.total}.</strong> Revisa les marcades en vermell i torna-ho a provar: pots fer tots els intents que necessitis.</p>
              {Object.values(resultat.explanations).length > 0 && (
                <ul className="list-disc pl-6 mt-2">{Object.entries(resultat.explanations).map(([k, t]) => <li key={k}>{t}</li>)}</ul>
              )}
            </Avis>
          )}
        </div>
      )}
      {error && <Avis>{error}</Avis>}

      {pistes > 0 && (
        <div className="fitxa p-3 my-3 border-l-4 !border-l-warn" aria-live="polite">
          <p className="font-bold">Pistes de l'arxiver</p>
          <ol className="list-decimal pl-6">{llistaPistes.slice(0, pistes).map((p, i) => <li key={i}>{p}</li>)}</ol>
        </div>
      )}

      <div className="flex flex-wrap gap-2 mt-4 no-imprimir">
        {!resultat ? (
          <button className="btn btn-primari" onClick={comprova} disabled={enviant || falten > 0}>
            {enviant ? "Comprovant…" : falten > 0 ? `Falten ${falten} respostes` : "Comprova les respostes"}
          </button>
        ) : !resultat.complete ? (
          <button className="btn btn-primari" onClick={reintenta}>Torna-ho a provar</button>
        ) : (
          <button className="btn btn-secundari" onClick={() => { setResultat(null); }}>Torna a fer l'activitat</button>
        )}
        {pistes < llistaPistes.length && (
          <button className="btn btn-secundari" onClick={() => setPistes((n) => n + 1)}>
            {pistes === 0 ? "Demana una pista" : "Una altra pista"}
          </button>
        )}
      </div>
    </section>
  );
}
