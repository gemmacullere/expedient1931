import { useEffect, useMemo, useRef, useState } from "react";
import type { Missio, Pas, ResultatActivitat } from "../lib/tipus.ts";
import { Ric } from "../lib/text.tsx";
import Activitat from "../activitats/Activitat.tsx";
import type { Resposta } from "../activitats/comu.ts";
import { FitxaFont } from "./FitxaFont.tsx";
import { Avis } from "./ui.tsx";

type Props = {
  missio: Missio;
  previsualitzacio?: boolean;
  corregeix: (id: string, r: Resposta) => Promise<ResultatActivitat>;
  onObreFont?: (id: string) => void;
  onPas?: (pas: number) => void;
  onNota?: (text: string) => Promise<void>;
  onTest?: () => Promise<void>;
};

const etiquetaPas = (m: Missio, p: Pas) =>
  p.tipus === "narrativa" ? "L'encàrrec" : p.tipus === "objectius" ? "Objectius" : p.tipus === "resum" ? "Resum i conclusió"
  : p.tipus === "test" ? "Test de la missió" : p.tipus === "seccio" ? m.sections.find((s) => s.id === p.id)?.title ?? "Secció"
  : m.activities.find((a) => a.id === p.id)?.title ?? "Activitat";

export default function ReproductorMissio({ missio, previsualitzacio, corregeix, onObreFont, onPas, onNota, onTest }: Props) {
  const passos = missio.content.passos;
  const [pas, setPas] = useState(Math.min(missio.resume_step ?? 0, passos.length - 1));
  const [fetes, setFetes] = useState(() => new Set(missio.activities.filter((a) => a.status === "completada").map((a) => a.id)));
  const [vista, setVista] = useState<"missio" | "documents">("missio");
  const [nota, setNota] = useState(missio.note ?? "");
  const [estatNota, setEstatNota] = useState<"" | "desant" | "desat" | "error">("");
  const [quadern, setQuadern] = useState(false);
  const [index, setIndex] = useState(false);
  const [iniciant, setIniciant] = useState(false);
  const [errTest, setErrTest] = useState<string | null>(null);
  const titolRef = useRef<HTMLHeadingElement>(null);
  const temporitzador = useRef<number | undefined>(undefined);

  const obligatories = missio.activities.filter((a) => a.required);
  const pendents = obligatories.filter((a) => !fetes.has(a.id));

  useEffect(() => { onPas?.(pas); titolRef.current?.focus(); window.scrollTo({ top: 0 }); }, [pas]); // eslint-disable-line

  const canviaNota = (t: string) => {
    setNota(t); if (!onNota) return;
    window.clearTimeout(temporitzador.current); setEstatNota("desant");
    temporitzador.current = window.setTimeout(() => {
      onNota(t).then(() => setEstatNota("desat")).catch(() => setEstatNota("error"));
    }, 900);
  };

  const p = passos[pas];
  const contingut = useMemo(() => {
    const m = missio;
    switch (p.tipus) {
      case "narrativa":
        return (<div className="carpeta p-6 lectura space-y-4">
          <p className="segell text-stamp text-sm">{m.content.expedient}</p>
          {m.content.narrativa.map((t, i) => <p key={i}><Ric text={t} /></p>)}
        </div>);
      case "objectius":
        return (<div className="fitxa p-6">
          <p className="mb-3">En acabar aquest expedient hauràs de ser capaç de:</p>
          <ul className="list-disc pl-6 space-y-1 lectura">{m.content.objectius.map((o) => <li key={o}>{o}</li>)}</ul>
          <p className="text-sm text-ink-2 mt-4">Durada orientativa: {m.duration_min} minuts.</p>
        </div>);
      case "seccio": {
        const s = m.sections.find((x) => x.id === p.id)!;
        return (<div>
          <div className="lectura">{(s.body.paragrafs ?? []).map((t, i) => <p key={i}><Ric text={t} /></p>)}</div>
          {s.body.destacat && <aside className="fitxa border-l-4 !border-l-stamp p-4 my-4 lectura"><strong>Nota de l'arxiver: </strong>{s.body.destacat}</aside>}
          {(s.body.conceptes ?? []).length > 0 && (
            <p className="my-4 text-sm">Conceptes clau: {(s.body.conceptes ?? []).map((c) => <span key={c} className="inline-block border border-sepia text-sepia rounded px-2 py-0.5 mr-1 mb-1">{c}</span>)}
              <span className="text-ink-2"> (els trobaràs al glossari)</span></p>
          )}
          {(s.body.fonts ?? []).map((id) => { const f = m.sources.find((x) => x.id === id); return f ? <FitxaFont key={id} font={f} onObre={onObreFont} /> : null; })}
        </div>);
      }
      case "activitat": {
        const a = m.activities.find((x) => x.id === p.id)!;
        return <Activitat key={a.id} senseTitol activitat={a} fonts={m.sources} corregeix={corregeix}
          onCompletada={() => setFetes((s) => new Set(s).add(a.id))} />;
      }
      case "resum":
        return (<div className="fitxa p-6">
          <ul className="list-disc pl-6 space-y-2 lectura">{m.content.resum.map((r) => <li key={r}><Ric text={r} /></li>)}</ul>
          <div className="carpeta p-4 mt-5 lectura"><strong>Conclusió de l'expedient: </strong>{m.content.conclusio}</div>
        </div>);
      case "test":
        return (<div className="fitxa p-6 space-y-3">
          <p>El test té <strong>10 preguntes</strong> de 4 opcions. Cal un <strong>{String(m.pass_threshold).replace(".", ",")}</strong> per superar la missió.</p>
          <p>Per a la nota compta <strong>només el primer intent completat</strong>. Si no el superes, el pots repetir tantes vegades com calgui.</p>
          <p>Mentre fas el test no podràs consultar el glossari, el quadern ni els continguts. Si tanques el navegador, el test es manté obert amb les respostes desades.</p>
          {m.status === "superada" ? <Avis tipus="ok">Ja has superat aquesta missió.</Avis>
            : pendents.length > 0 ? (
              <Avis tipus="alerta">Abans del test has de completar aquestes activitats:
                <ul className="list-disc pl-6">{pendents.map((a) => <li key={a.id}>
                  <button className="underline" onClick={() => setPas(passos.findIndex((x) => x.id === a.id))}>{a.title}</button></li>)}</ul>
              </Avis>
            ) : previsualitzacio ? <Avis tipus="info">En previsualització no es crea cap intent. Fes servir «Previsualitza el test».</Avis>
            : (
              <button className="btn btn-primari" disabled={iniciant} onClick={async () => {
                setIniciant(true); setErrTest(null);
                try { await onTest?.(); } catch (e) { setErrTest((e as Error).message); } finally { setIniciant(false); }
              }}>{iniciant ? "Preparant el test…" : "Comença el test"}</button>
            )}
          {errTest && <Avis>{errTest}</Avis>}
        </div>);
    }
  }, [p, missio, pendents.length, iniciant, errTest]); // eslint-disable-line

  return (
    <div className="grid lg:grid-cols-[260px_1fr] gap-6">
      <nav aria-label="Passos de la missió" className="no-imprimir">
        <div className="flex gap-1 mb-3" role="tablist">
          <button role="tab" aria-selected={vista === "missio"} className={`btn flex-1 !min-h-[40px] text-sm ${vista === "missio" ? "btn-primari" : "btn-secundari"}`} onClick={() => setVista("missio")}>Missió</button>
          <button role="tab" aria-selected={vista === "documents"} className={`btn flex-1 !min-h-[40px] text-sm ${vista === "documents" ? "btn-primari" : "btn-secundari"}`} onClick={() => setVista("documents")}>Documents ({missio.sources.length})</button>
        </div>
        <button className="btn btn-secundari w-full mb-2 text-sm lg:!hidden" aria-expanded={index} aria-controls="index-passos" onClick={() => setIndex((v) => !v)}>
          {index ? "Amaga l'índex de passos" : `Índex de passos (${pas + 1}/${passos.length})`}
        </button>
        <ol id="index-passos" className={`space-y-1 text-sm ${index ? "" : "hidden"} lg:block`}>
          {passos.map((x, i) => {
            const feta = x.tipus === "activitat" && x.id && fetes.has(x.id);
            return (
              <li key={i}>
                <button onClick={() => { setVista("missio"); setPas(i); setIndex(false); }} aria-current={i === pas && vista === "missio" ? "step" : undefined}
                  className={`w-full text-left rounded px-2 py-1.5 min-h-[36px] ${i === pas && vista === "missio" ? "bg-sepia text-white" : "hover:bg-paper-2"}`}>
                  <span aria-hidden="true" className="inline-block w-5">{feta ? "✓" : x.tipus === "activitat" ? "○" : "·"}</span>
                  {etiquetaPas(missio, x)}{feta && <span className="sr-only"> (resolta)</span>}
                </button>
              </li>
            );
          })}
        </ol>
        <p className="text-xs text-ink-2 mt-3">Activitats obligatòries: {obligatories.length - pendents.length}/{obligatories.length}</p>
        {onNota && <button className="btn btn-secundari w-full mt-3 text-sm" aria-expanded={quadern} onClick={() => setQuadern((v) => !v)}>{quadern ? "Amaga el quadern" : "Obre el quadern d'investigació"}</button>}
      </nav>

      <div>
        <p className="font-display text-sepia uppercase tracking-widest text-sm">{missio.content.expedient} · {missio.title}</p>
        {vista === "documents" ? (
          <section>
            <h1 ref={titolRef} tabIndex={-1} className="text-3xl mb-2">Explorador de documents</h1>
            <p className="text-ink-2 mb-2">Tots els documents d'aquest expedient. Obre'ls per consultar la fitxa completa.</p>
            {missio.sources.map((f) => <FitxaFont key={f.id} font={f} onObre={onObreFont} />)}
          </section>
        ) : (
          <section>
            <h1 ref={titolRef} tabIndex={-1} className="text-3xl mb-4">{etiquetaPas(missio, p)}</h1>
            {contingut}
            <div className="flex justify-between gap-2 mt-8 no-imprimir">
              <button className="btn btn-secundari" disabled={pas === 0} onClick={() => setPas(pas - 1)}>← Anterior</button>
              <span className="self-center text-sm text-ink-2">Pas {pas + 1} de {passos.length}</span>
              <button className="btn btn-primari" disabled={pas === passos.length - 1} onClick={() => setPas(pas + 1)}>Següent →</button>
            </div>
          </section>
        )}
        {quadern && onNota && (
          <aside className="fitxa p-4 mt-6" aria-labelledby="quadern-t">
            <h2 id="quadern-t" className="text-xl">Quadern d'investigació · {missio.title}</h2>
            <label htmlFor="nota" className="sr-only">Les teves notes</label>
            <textarea id="nota" className="camp mt-2 min-h-[160px] lectura" maxLength={8000} value={nota} onChange={(e) => canviaNota(e.target.value)}
              placeholder="Apunta-hi pistes, preguntes i conclusions…" />
            <p className="text-xs text-ink-2" aria-live="polite">{estatNota === "desant" ? "Desant…" : estatNota === "desat" ? "Desat" : estatNota === "error" ? "No s'ha pogut desar. Es tornarà a provar quan escriguis." : ""}</p>
          </aside>
        )}
      </div>
    </div>
  );
}
