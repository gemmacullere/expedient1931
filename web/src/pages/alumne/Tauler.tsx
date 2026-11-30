import { Link } from "react-router-dom";
import { useEffect } from "react";
import { useAlumne } from "../../context/Alumne.tsx";
import { Barra, Titol } from "../../components/ui.tsx";
import type { MissioResum } from "../../lib/tipus.ts";

const ESTAT: Record<string, { text: string; classe: string }> = {
  bloquejada: { text: "Bloquejada", classe: "text-ink-2" },
  disponible: { text: "En investigació", classe: "text-sepia" },
  activitats_completades: { text: "Test pendent", classe: "text-warn" },
  superada: { text: "Superada", classe: "text-ok" },
};

function Targeta({ m }: { m: MissioResum }) {
  const e = ESTAT[m.status];
  const bloq = m.status === "bloquejada";
  const cos = (
    <>
      <div className="flex justify-between items-start gap-2">
        <p className="font-display text-sepia text-sm">Expedient {m.id}/6 · {m.duration_min} min</p>
        <span className={`segell text-xs ${e.classe}`}>{e.text}</span>
      </div>
      <h2 className="text-xl mt-2">{m.title}</h2>
      <p className="text-ink-2 text-sm mb-3">{m.subtitle}</p>
      {!bloq && <Barra valor={m.activities_done} max={m.activities_total} etiqueta="Activitats obligatòries" />}
      {m.attempts > 0 && <p className="text-xs text-ink-2 mt-2">Intents de test lliurats: {m.attempts}</p>}
      {bloq && <p className="text-sm text-ink-2">Supera la missió {m.id - 1} per obrir aquest expedient.</p>}
    </>
  );
  return bloq
    ? <li className="carpeta p-4 opacity-75" aria-disabled="true">{cos}</li>
    : <li><Link to={`/missio/${m.id}`} className="fitxa p-4 block hover:-translate-y-0.5 transition-transform no-underline text-ink">{cos}</Link></li>;
}

export default function Tauler() {
  const { estat, refresca } = useAlumne();
  useEffect(() => { refresca(); }, [refresca]);
  if (!estat?.missions) return null;
  const sup = estat.missions.filter((m) => m.status === "superada").length;
  const f = estat.final!;
  const actual = estat.missions.find((m) => m.status === "disponible" || m.status === "activitats_completades");
  return (
    <div>
      <Titol petit={`Investigador/a: ${estat.student.first_name} ${estat.student.last_name1}`}>Tauler de l'expedient</Titol>
      {estat.open_attempt && (
        <div className="fitxa p-4 mb-6 border-l-4 !border-l-stamp">
          <p className="font-bold">Tens un test començat.</p>
          <p className="text-sm">Les respostes que ja has marcat estan desades.</p>
          <Link className="btn btn-primari mt-2" to={`/test/${estat.open_attempt.id}`}>Continua el test</Link>
        </div>
      )}
      <div className="grid md:grid-cols-3 gap-4 mb-6">
        <div className="fitxa p-4"><Barra valor={sup} max={6} etiqueta="Missions superades" /></div>
        <div className="fitxa p-4"><Barra valor={estat.sources_seen ?? 0} max={estat.sources_total ?? 0} etiqueta="Documents examinats" /></div>
        <div className="fitxa p-4 flex items-center justify-between gap-2">
          <span>{actual ? <>Continua per l'<strong>expedient {actual.id}</strong></> : sup === 6 ? "Missions completades" : ""}</span>
          {actual && <Link className="btn btn-primari" to={`/missio/${actual.id}`}>Continua</Link>}
        </div>
      </div>
      <ul className="grid md:grid-cols-2 xl:grid-cols-3 gap-4">{estat.missions.map((m) => <Targeta key={m.id} m={m} />)}</ul>
      <section className="carpeta p-5 mt-8">
        <h2 className="text-2xl">Test final</h2>
        {f.submitted && !f.retry_authorized ? (
          <p>Ja has lliurat el test final. <Link className="underline text-sepia" to="/completat">Veure l'expedient completat</Link></p>
        ) : !f.all_missions_passed ? (
          <p>S'obrirà quan hagis superat les sis missions i la professora l'activi per a la teva classe.</p>
        ) : !estat.access.final_exam_enabled ? (
          <p>Has superat totes les missions. Ara cal esperar que la professora activi el test final.</p>
        ) : (
          <Link className="btn btn-primari mt-2" to="/final">Vés al test final</Link>
        )}
      </section>
      <p className="mt-6 text-sm"><Link className="underline" to="/instruccions">Instruccions</Link> · <Link className="underline" to="/avaluacio">Com s'avalua</Link> · <Link className="underline" to="/privacitat">Tractament de dades</Link></p>
    </div>
  );
}
