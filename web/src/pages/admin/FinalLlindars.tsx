import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import { Avis, Carregant, Titol } from "../../components/ui.tsx";

type S = { final: { pass_threshold: number; feedback_published: boolean }; missions: { id: number; title: string; pass_threshold: number }[] };

export default function FinalLlindars() {
  const [s, setS] = useState<S | null>(null);
  const [valors, setValors] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const carrega = () => rpc<S>("admin_get_settings").then((x) => {
    setS(x); setValors({ final: String(x.final.pass_threshold), ...Object.fromEntries(x.missions.map((m) => [String(m.id), String(m.pass_threshold)])) });
  }).catch((e) => setError(missatge(e)));
  useEffect(() => { carrega(); }, []);
  const fes = async (fn: string, args: Record<string, unknown>, text: string) => {
    setError(null); setOk(null);
    try { await rpc(fn, args); setOk(text); carrega(); } catch (e) { setError(missatge(e)); }
  };
  const llindar = (clau: string) => {
    const v = Number(String(valors[clau]).replace(",", "."));
    if (!(v >= 0 && v <= 10)) { setError("El llindar ha d'estar entre 0 i 10."); return; }
    fes("admin_set_threshold", { p_mission_id: clau === "final" ? null : Number(clau), p_value: v }, "Llindar desat. S'aplica als intents nous.");
  };
  if (!s) return error ? <Avis>{error}</Avis> : <Carregant />;
  return (
    <div className="max-w-3xl">
      <Titol petit="Configuració">Test final i llindars</Titol>
      {error && <Avis>{error}</Avis>}{ok && <Avis tipus="ok">{ok}</Avis>}
      <section className="fitxa p-5 mb-6">
        <h2 className="text-xl mb-2">Resultats del test final</h2>
        <p className="mb-3">Estat: <strong>{s.final.feedback_published ? "publicats (l'alumnat veu nota i preguntes fallades)" : "no publicats (l'alumnat només veu «lliurat»)"}</strong></p>
        {s.final.feedback_published
          ? <button className="btn btn-secundari" onClick={() => fes("admin_set_feedback_published", { p_value: false }, "Resultats ocultats a l'alumnat.")}>Torna a ocultar els resultats</button>
          : <button className="btn btn-primari" onClick={() => fes("admin_set_feedback_published", { p_value: true }, "Resultats publicats.")}>Publica els resultats del test final</button>}
        <p className="text-sm text-ink-2 mt-3">L'activació del test final per classe es fa a <Link className="underline" to="/admin/acces">Accés i horaris</Link>. Les autoritzacions excepcionals per repetir-lo es fan des de la fitxa de cada alumne.</p>
      </section>
      <section className="fitxa p-5">
        <h2 className="text-xl mb-2">Llindars de superació</h2>
        <p className="text-sm text-ink-2 mb-3">Un canvi de llindar només afecta els intents nous: els intents ja lliurats no es recalculen.</p>
        <table className="taula">
          <thead><tr><th>Prova</th><th>Llindar (0-10)</th><th><span className="sr-only">Desa</span></th></tr></thead>
          <tbody>
            {[...s.missions.map((m) => [String(m.id), `Missió ${m.id}. ${m.title}`]), ["final", "Test final"]].map(([k, t]) => (
              <tr key={k}><td><label htmlFor={`ll-${k}`}>{t}</label></td>
                <td><input id={`ll-${k}`} className="camp !w-28" inputMode="decimal" value={valors[k] ?? ""} onChange={(e) => setValors({ ...valors, [k]: e.target.value })} /></td>
                <td><button className="btn btn-secundari !min-h-[38px] text-sm" onClick={() => llindar(k)}>Desa</button></td></tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
