import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { funcio, rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import { dataHora } from "../../lib/dates.ts";
import { nomLlista } from "../../lib/ordenacio.ts";
import { validaFiles } from "../../lib/excel/validacio.ts";
import { Avis, Carregant, Modal, Titol } from "../../components/ui.tsx";
import { FiltreClasse } from "./Tauler.tsx";

export type AlumneLlista = {
  id: string; first_name: string; last_name1: string; last_name2: string; email: string; class_id: string; active: boolean;
  linked: boolean; first_access_at: string | null; last_activity_at: string | null; missions_passed: number;
  current_mission: number | null; final_status: string | null;
};
const buit = { first_name: "", last_name1: "", last_name2: "", email: "", class_id: "A" };

export default function Alumnes() {
  const [classe, setClasse] = useState("");
  const [cerca, setCerca] = useState("");
  const [llista, setLlista] = useState<AlumneLlista[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const [nou, setNou] = useState<typeof buit | null>(null);
  const [edita, setEdita] = useState<AlumneLlista | null>(null);
  const [nouCorreu, setNouCorreu] = useState("");
  const [esborra, setEsborra] = useState<AlumneLlista | null>(null);
  const [confirmacio, setConfirmacio] = useState("");
  const [ocupat, setOcupat] = useState(false);

  const carrega = useCallback(() => {
    rpc<AlumneLlista[]>("admin_list_students", { p_class_id: classe || null, p_search: cerca || null }).then(setLlista).catch((e) => setError(missatge(e)));
  }, [classe, cerca]);
  useEffect(() => { const t = setTimeout(carrega, 250); return () => clearTimeout(t); }, [carrega]);

  const executa = async (f: () => Promise<unknown>, text: string) => {
    setOcupat(true); setError(null); setOk(null);
    try { await f(); setOk(text); carrega(); return true; } catch (e) { setError(missatge(e)); return false; } finally { setOcupat(false); }
  };

  const afegeix = async (ev: FormEvent) => {
    ev.preventDefault(); if (!nou) return;
    const [v] = validaFiles([[nou.first_name, nou.last_name1, nou.last_name2, nou.email, nou.class_id]]);
    if (v.errors.length) { setError(v.errors.join(". ")); return; }
    let resultat = "";
    const fet = await executa(async () => {
      const r = await funcio<{ creats: number; omesos: number; resultat: { errors?: string[] }[] }>("gestio-alumnes", { accio: "importar", mode: "afegir", files: [v] });
      if (r.omesos) throw new Error("CORREU_EN_US");
      if (!r.creats) throw new Error(r.resultat[0]?.errors?.join(". ") || "SERVIDOR");
      resultat = "Alumne afegit. Ja pot entrar amb el codi enviat al correu quan la classe estigui oberta.";
    }, "");
    if (fet) { setOk(resultat); setNou(null); }
  };
  const desaEdicio = async () => {
    if (!edita) return;
    const fet = await executa(async () => {
      await rpc("admin_update_student", { p_student_id: edita.id, p_first_name: edita.first_name, p_last_name1: edita.last_name1,
        p_last_name2: edita.last_name2, p_class_id: edita.class_id, p_active: edita.active });
      const nc = nouCorreu.trim().toLowerCase();
      if (nc && nc !== edita.email) await funcio("gestio-alumnes", { accio: "canviar_correu", student_id: edita.id, email: nc });
    }, "Canvis desats.");
    if (fet) setEdita(null);
  };
  const confirmaEsborrat = async () => {
    if (!esborra) return;
    const fet = await executa(() => funcio("gestio-alumnes", { accio: "eliminar", student_id: esborra.id, confirmacio }), "Alumne eliminat amb totes les seves dades.");
    if (fet) { setEsborra(null); setConfirmacio(""); }
  };

  return (
    <div>
      <Titol petit="Gestió">Alumnat</Titol>
      <div className="flex flex-wrap gap-3 items-end mb-4">
        <FiltreClasse valor={classe} onCanvi={setClasse} />
        <div className="flex-1 min-w-[14rem]"><label htmlFor="cerca" className="etiqueta">Cerca</label>
          <input id="cerca" type="search" className="camp" value={cerca} onChange={(e) => setCerca(e.target.value)} placeholder="Nom, cognom o correu" /></div>
        <button className="btn btn-primari" onClick={() => setNou({ ...buit, class_id: classe || "A" })}>Afegeix un alumne</button>
        <Link className="btn btn-secundari" to="/admin/importar">Importa des d'Excel</Link>
      </div>
      {error && <Avis>{error}</Avis>}{ok && <Avis tipus="ok">{ok}</Avis>}
      {!llista ? <Carregant /> : (
        <div className="overflow-x-auto">
          <p className="text-sm mb-2" aria-live="polite">{llista.length} alumnes</p>
          <table className="taula fitxa">
            <thead><tr><th>Alumne</th><th>Classe</th><th>Correu</th><th>Missions</th><th>Final</th><th>Darrera activitat</th><th>Estat</th><th><span className="sr-only">Accions</span></th></tr></thead>
            <tbody>{llista.map((a) => (
              <tr key={a.id} className={a.active ? "" : "opacity-60"}>
                <td><Link className="underline text-sepia font-bold" to={`/admin/alumnes/${a.id}`}>{nomLlista(a)}</Link></td>
                <td>{a.class_id}</td><td className="break-all">{a.email}</td>
                <td>{a.missions_passed}/6{a.current_mission ? ` (M${a.current_mission})` : ""}</td>
                <td>{a.final_status === "superat" ? "Superat" : a.final_status === "no_superat" ? "No superat" : "—"}</td>
                <td>{dataHora(a.last_activity_at)}</td>
                <td>{a.active ? "Actiu" : "Desactivat"}{!a.linked && " · sense compte"}</td>
                <td className="whitespace-nowrap">
                  <button className="underline mr-3" onClick={() => { setEdita({ ...a }); setNouCorreu(a.email); }}>Edita</button>
                  <button className="underline text-stamp" onClick={() => { setEsborra(a); setConfirmacio(""); }}>Elimina</button>
                </td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      )}

      <Modal obert={Boolean(nou)} titol="Afegeix un alumne" onTanca={() => setNou(null)}
        peu={<><button className="btn btn-secundari" onClick={() => setNou(null)}>Cancel·la</button><button form="f-nou" className="btn btn-primari" disabled={ocupat}>Afegeix</button></>}>
        {nou && <form id="f-nou" onSubmit={afegeix} className="grid gap-3 md:grid-cols-2">
          {([["first_name", "Nom"], ["last_name1", "Primer cognom"], ["last_name2", "Segon cognom"], ["email", "Correu electrònic"]] as const).map(([k, t]) => (
            <div key={k}><label className="etiqueta" htmlFor={`n-${k}`}>{t}</label><input id={`n-${k}`} className="camp" type={k === "email" ? "email" : "text"} value={nou[k]} onChange={(e) => setNou({ ...nou, [k]: e.target.value })} /></div>
          ))}
          <div><label className="etiqueta" htmlFor="n-cl">Classe</label><select id="n-cl" className="camp" value={nou.class_id} onChange={(e) => setNou({ ...nou, class_id: e.target.value })}>{["A", "B", "C"].map((c) => <option key={c}>{c}</option>)}</select></div>
        </form>}
      </Modal>

      <Modal obert={Boolean(edita)} titol="Edita l'alumne" onTanca={() => setEdita(null)}
        peu={<><button className="btn btn-secundari" onClick={() => setEdita(null)}>Cancel·la</button><button className="btn btn-primari" onClick={desaEdicio} disabled={ocupat}>Desa</button></>}>
        {edita && <div className="grid gap-3 md:grid-cols-2">
          {([["first_name", "Nom"], ["last_name1", "Primer cognom"], ["last_name2", "Segon cognom"]] as const).map(([k, t]) => (
            <div key={k}><label className="etiqueta" htmlFor={`e-${k}`}>{t}</label><input id={`e-${k}`} className="camp" value={edita[k]} onChange={(e) => setEdita({ ...edita, [k]: e.target.value })} /></div>
          ))}
          <div><label className="etiqueta" htmlFor="e-cl">Classe</label><select id="e-cl" className="camp" value={edita.class_id} onChange={(e) => setEdita({ ...edita, class_id: e.target.value })}>{["A", "B", "C"].map((c) => <option key={c}>{c}</option>)}</select></div>
          <div className="md:col-span-2"><label className="etiqueta" htmlFor="e-em">Correu electrònic</label><input id="e-em" type="email" className="camp" value={nouCorreu} onChange={(e) => setNouCorreu(e.target.value)} />
            <p className="text-xs text-ink-2 mt-1">Si el canvies, el correu antic deixarà de servir per entrar. El canvi queda registrat.</p></div>
          <label className="flex gap-2 items-center md:col-span-2"><input type="checkbox" checked={edita.active} onChange={(e) => setEdita({ ...edita, active: e.target.checked })} />Compte actiu (si el desactives, no podrà entrar però es conserven les dades)</label>
        </div>}
      </Modal>

      <Modal obert={Boolean(esborra)} titol="Eliminar definitivament?" onTanca={() => setEsborra(null)}
        peu={<><button className="btn btn-secundari" onClick={() => setEsborra(null)}>Cancel·la</button>
          <button className="btn btn-perill" disabled={ocupat || confirmacio.trim().toLowerCase() !== esborra?.email} onClick={confirmaEsborrat}>Elimina definitivament</button></>}>
        {esborra && <>
          <p>S'esborraran el compte de <strong>{nomLlista(esborra)}</strong> i totes les seves dades: progrés, intents, respostes i notes. <strong>No es pot desfer.</strong> Si només vols impedir l'accés, fes servir «Desactiva».</p>
          <p className="mt-2">Abans d'eliminar, recorda exportar les qualificacions si les necessites.</p>
          <label htmlFor="conf" className="etiqueta mt-3">Escriu el correu de l'alumne per confirmar: <span className="font-normal break-all">{esborra.email}</span></label>
          <input id="conf" className="camp" value={confirmacio} onChange={(e) => setConfirmacio(e.target.value)} autoComplete="off" />
        </>}
      </Modal>
    </div>
  );
}
