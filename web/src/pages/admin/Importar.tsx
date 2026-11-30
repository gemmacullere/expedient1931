import { useState } from "react";
import { funcio, rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import { descarrega } from "../../lib/descarrega.ts";
import type { FilaValidada } from "../../lib/excel/validacio.ts";
import { Avis, Titol } from "../../components/ui.tsx";

type Res = { creats: number; actualitzats: number; omesos: number; erronis: number; resultat: { fila: number; email: string; estat: string; errors?: string[] }[] };
const ESTAT: Record<string, string> = { creat: "Creat", actualitzat: "Actualitzat", ja_existeix: "Ja existia (omès)", error: "Error" };

export default function Importar() {
  const [files, setFiles] = useState<FilaValidada[] | null>(null);
  const [nomFitxer, setNomFitxer] = useState("");
  const [mode, setMode] = useState<"afegir" | "actualitzar">("afegir");
  const [error, setError] = useState<string | null>(null);
  const [res, setRes] = useState<Res | null>(null);
  const [ocupat, setOcupat] = useState(false);

  const llegeix = async (f: File | undefined) => {
    setError(null); setRes(null); setFiles(null);
    if (!f) return;
    if (!/\.xlsx$/i.test(f.name)) { setError("Cal un fitxer .xlsx (Excel)."); return; }
    if (f.size > 2_000_000) { setError("El fitxer és massa gran (màxim 2 MB)."); return; }
    setOcupat(true); setNomFitxer(f.name);
    try {
      const { llegeixAlumnes } = await import("../../lib/excel/importacio.ts");
      const llista = await rpc<{ email: string }[]>("admin_list_students", { p_class_id: null, p_search: null });
      const r = await llegeixAlumnes(await f.arrayBuffer(), new Set(llista.map((x) => x.email)));
      if (r.error) setError(r.error); else setFiles(r.files);
    } catch (e) { setError(missatge(e)); } finally { setOcupat(false); }
  };
  const valides = (files ?? []).filter((f) => f.errors.length === 0);
  const importa = async () => {
    setOcupat(true); setError(null);
    try {
      const r = await funcio<Res>("gestio-alumnes", { accio: "importar", mode, files: valides.map(({ first_name, last_name1, last_name2, email, class_id }) => ({ first_name, last_name1, last_name2, email, class_id })) });
      setRes(r); setFiles(null);
    } catch (e) { setError(missatge(e)); } finally { setOcupat(false); }
  };
  const plantilla = async () => {
    const { plantillaImportacio } = await import("../../lib/excel/importacio.ts");
    descarrega("Plantilla_importacio_alumnat.xlsx", await plantillaImportacio());
  };

  return (
    <div>
      <Titol petit="Alumnat">Importar des d'Excel</Titol>
      <ol className="list-decimal pl-6 mb-4 space-y-1">
        <li>Descarrega la plantilla i omple una fila per alumne: <strong>Nom, Primer cognom, Segon cognom, Correu electrònic, Classe</strong>.</li>
        <li>Puja el fitxer. Veuràs una previsualització amb els errors <strong>abans de desar res</strong>.</li>
        <li>Confirma la importació. Es creen els comptes al servidor (sense registre públic) i l'alumnat podrà entrar amb el codi que rebrà al correu.</li>
      </ol>
      <button className="btn btn-secundari mb-4" onClick={plantilla}>Descarrega la plantilla (.xlsx)</button>
      <div className="fitxa p-4 mb-4">
        <label htmlFor="fitxer" className="etiqueta">Fitxer d'alumnat (.xlsx)</label>
        <input id="fitxer" type="file" accept=".xlsx,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" onChange={(e) => llegeix(e.target.files?.[0])} className="camp" />
      </div>
      {ocupat && <p role="status">Processant…</p>}
      {error && <Avis>{error}</Avis>}
      {files && (
        <section>
          <h2 className="text-xl mb-2">Previsualització de «{nomFitxer}»</h2>
          <p className="mb-2">{files.length} files · <strong className="text-ok">{valides.length} correctes</strong> · <strong className="text-stamp">{files.length - valides.length} amb errors</strong> (les files amb errors no s'importaran).</p>
          <fieldset className="flex flex-wrap gap-4 mb-3"><legend className="etiqueta">Si un correu ja existeix</legend>
            <label className="flex gap-2 items-center"><input type="radio" checked={mode === "afegir"} onChange={() => setMode("afegir")} />No el modifiquis (només afegeix nous)</label>
            <label className="flex gap-2 items-center"><input type="radio" checked={mode === "actualitzar"} onChange={() => setMode("actualitzar")} />Actualitza nom i classe</label>
          </fieldset>
          <div className="overflow-x-auto max-h-[60vh] mb-4">
            <table className="taula fitxa">
              <thead><tr><th>Fila</th><th>Nom</th><th>Primer cognom</th><th>Segon cognom</th><th>Correu</th><th>Classe</th><th>Validació</th></tr></thead>
              <tbody>{files.map((f) => (
                <tr key={f.fila} className={f.errors.length ? "bg-[#fbeaea]" : ""}>
                  <td>{f.fila}</td><td>{f.first_name}</td><td>{f.last_name1}</td><td>{f.last_name2}</td><td className="break-all">{f.email}</td><td>{f.class_id}</td>
                  <td>{f.errors.length ? <span className="text-stamp font-bold">{f.errors.join(". ")}</span> : <span className="text-ok">Correcta</span>}
                    {f.avisos.length > 0 && <span className="block text-xs text-warn">{f.avisos.join(". ")}</span>}</td>
                </tr>
              ))}</tbody>
            </table>
          </div>
          <button className="btn btn-primari" disabled={ocupat || valides.length === 0} onClick={importa}>Importa {valides.length} alumnes</button>
        </section>
      )}
      {res && (
        <section>
          <Avis tipus="ok">Importació acabada: {res.creats} creats, {res.actualitzats} actualitzats, {res.omesos} omesos, {res.erronis} amb errors.</Avis>
          <table className="taula fitxa"><thead><tr><th>Fila enviada</th><th>Correu</th><th>Resultat</th></tr></thead>
            <tbody>{res.resultat.map((x) => <tr key={x.fila}><td>{x.fila}</td><td>{x.email}</td><td>{ESTAT[x.estat] ?? x.estat}{x.errors ? `: ${x.errors.join(". ")}` : ""}</td></tr>)}</tbody></table>
        </section>
      )}
    </div>
  );
}
