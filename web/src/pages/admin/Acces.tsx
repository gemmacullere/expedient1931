import { useCallback, useEffect, useState, type FormEvent } from "react";
import { rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import { dataHora, madridAISO } from "../../lib/dates.ts";
import { Avis, Carregant, Titol } from "../../components/ui.tsx";

type A = {
  classes: { class_id: string; name: string; enabled: boolean; open_now: boolean; final_exam_enabled: boolean; updated_at: string }[];
  sessions: { id: number; class_id: string; starts_at: string; ends_at: string; note: string | null; active: boolean }[];
};

export default function Acces() {
  const [a, setA] = useState<A | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [form, setForm] = useState({ classes: ["A"] as string[], inici: "", fi: "", nota: "" });
  const carrega = useCallback(() => rpc<A>("admin_get_access").then(setA).catch((e) => setError(missatge(e))), []);
  useEffect(() => { carrega(); const t = setInterval(carrega, 30000); return () => clearInterval(t); }, [carrega]);

  const fes = async (fn: string, args: Record<string, unknown>, text: string) => {
    setError(null); setOk(null);
    try { await rpc(fn, args); setOk(text); await carrega(); } catch (e) { setError(missatge(e)); }
  };
  const programa = async (ev: FormEvent) => {
    ev.preventDefault();
    if (!form.classes.length || !form.inici || !form.fi) { setError("Cal triar classes i indicar l'hora d'obertura i de tancament."); return; }
    await fes("admin_add_session", { p_class_ids: form.classes, p_starts: madridAISO(form.inici), p_ends: madridAISO(form.fi), p_note: form.nota },
      "Franja programada.");
    setForm({ ...form, nota: "" });
  };
  if (!a) return error ? <Avis>{error}</Avis> : <Carregant />;
  const ids = a.classes.map((c) => c.class_id);

  return (
    <div>
      <Titol petit="Control d'accés per classe">Accés i horaris</Titol>
      <p className="mb-4 text-ink-2">Una classe és oberta si l'has activat manualment o si hi ha una franja programada en curs. En tancar-la, l'alumnat connectat veu l'avis de sessió finalitzada en pocs segons i el progrés queda desat. Tu sempre pots entrar al panell.</p>
      <div className="flex flex-wrap gap-2 mb-4">
        <button className="btn btn-primari" onClick={() => fes("admin_set_class_access", { p_class_ids: ids, p_enabled: true }, "S'han obert totes les classes.")}>Obre totes les classes</button>
        <button className="btn btn-perill" onClick={() => fes("admin_set_class_access", { p_class_ids: ids, p_enabled: false }, "S'han tancat totes les classes.")}>Tanca totes les classes</button>
      </div>
      {error && <Avis>{error}</Avis>}{ok && <Avis tipus="ok">{ok}</Avis>}
      <div className="grid md:grid-cols-3 gap-4 mb-8">
        {a.classes.map((c) => (
          <section key={c.class_id} className="fitxa p-4" aria-labelledby={`cl-${c.class_id}`}>
            <h2 id={`cl-${c.class_id}`} className="text-xl">{c.name}</h2>
            <p className={`segell my-2 ${c.open_now ? "text-ok" : "text-stamp"}`}>{c.open_now ? "Oberta ara" : "Tancada"}</p>
            <p className="text-sm text-ink-2">Activació manual: {c.enabled ? "sí" : "no"} · Darrer canvi: {dataHora(c.updated_at)}</p>
            <div className="flex flex-wrap gap-2 mt-3">
              {c.enabled
                ? <button className="btn btn-perill" onClick={() => fes("admin_set_class_access", { p_class_ids: [c.class_id], p_enabled: false }, `${c.name}: accés tancat.`)}>Tanca l'accés</button>
                : <button className="btn btn-primari" onClick={() => fes("admin_set_class_access", { p_class_ids: [c.class_id], p_enabled: true }, `${c.name}: accés obert.`)}>Obre l'accés</button>}
            </div>
            <label className="flex items-center gap-2 mt-4 font-bold">
              <input type="checkbox" className="h-5 w-5" checked={c.final_exam_enabled}
                onChange={(e) => fes("admin_set_final_exam", { p_class_ids: [c.class_id], p_enabled: e.target.checked }, `${c.name}: test final ${e.target.checked ? "activat" : "desactivat"}.`)} />
              Test final activat
            </label>
          </section>
        ))}
      </div>

      <section className="fitxa p-5 mb-6">
        <h2 className="text-xl mb-3">Programa una franja d'accés (hora de Madrid)</h2>
        <form onSubmit={programa} className="grid md:grid-cols-2 gap-3">
          <fieldset className="md:col-span-2 flex gap-4"><legend className="etiqueta">Classes</legend>
            {ids.map((id) => <label key={id} className="flex gap-2 items-center"><input type="checkbox" checked={form.classes.includes(id)}
              onChange={(e) => setForm({ ...form, classes: e.target.checked ? [...form.classes, id] : form.classes.filter((x) => x !== id) })} />4t {id}</label>)}
          </fieldset>
          <div><label htmlFor="ini" className="etiqueta">Obertura</label><input id="ini" type="datetime-local" className="camp" value={form.inici} onChange={(e) => setForm({ ...form, inici: e.target.value })} /></div>
          <div><label htmlFor="fi" className="etiqueta">Tancament</label><input id="fi" type="datetime-local" className="camp" value={form.fi} onChange={(e) => setForm({ ...form, fi: e.target.value })} /></div>
          <div className="md:col-span-2"><label htmlFor="nt" className="etiqueta">Nota (opcional)</label><input id="nt" className="camp" maxLength={120} value={form.nota} onChange={(e) => setForm({ ...form, nota: e.target.value })} placeholder="Ex.: sessió 3, missió 3" /></div>
          <button className="btn btn-primari md:col-span-2 justify-self-start">Programa la franja</button>
        </form>
      </section>

      <h2 className="text-xl mb-2">Franges programades (darreres dues setmanes i futures)</h2>
      {a.sessions.length === 0 ? <p className="text-ink-2">No n'hi ha cap.</p> : (
        <table className="taula fitxa">
          <thead><tr><th>Classe</th><th>Obertura</th><th>Tancament</th><th>Nota</th><th>Estat</th><th><span className="sr-only">Accions</span></th></tr></thead>
          <tbody>{a.sessions.map((s) => (
            <tr key={s.id}><td>4t {s.class_id}</td><td>{dataHora(s.starts_at)}</td><td>{dataHora(s.ends_at)}</td><td>{s.note}</td>
              <td>{s.active ? <strong className="text-ok">En curs</strong> : new Date(s.starts_at) > new Date() ? "Futura" : "Acabada"}</td>
              <td><button className="underline text-stamp" onClick={() => fes("admin_delete_session", { p_id: s.id }, "Franja eliminada.")}>Elimina</button></td></tr>
          ))}</tbody>
        </table>
      )}
    </div>
  );
}
