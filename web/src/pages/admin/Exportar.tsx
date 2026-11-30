import { useState } from "react";
import { rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import { descarrega } from "../../lib/descarrega.ts";
import type { DadesExport } from "../../lib/excel/exportacio.ts";
import { Avis, Titol } from "../../components/ui.tsx";

export default function Exportar() {
  const [ocupat, setOcupat] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [ok, setOk] = useState<string | null>(null);
  const genera = async (classe: string) => {
    const x = await import("../../lib/excel/exportacio.ts");
    const d = await rpc<DadesExport>("admin_export", { p_class_id: classe });
    return { nom: x.nomFitxer(classe), dades: await x.llibreABuffer(x.construeixLlibre(d)) };
  };
  const una = async (c: string) => {
    setOcupat(c); setError(null); setOk(null);
    try { const f = await genera(c); descarrega(f.nom, f.dades); setOk(`${f.nom} generat.`); } catch (e) { setError(missatge(e)); } finally { setOcupat(null); }
  };
  const totes = async () => {
    setOcupat("zip"); setError(null); setOk(null);
    try {
      const x = await import("../../lib/excel/exportacio.ts");
      const fitxers = [await genera("A"), await genera("B"), await genera("C")];
      descarrega("Qualificacions_4ESO.zip", (await x.zipDeLlibres(fitxers)) as Blob, "application/zip");
      setOk("ZIP generat amb els tres llibres.");
    } catch (e) { setError(missatge(e)); } finally { setOcupat(null); }
  };
  return (
    <div className="max-w-3xl">
      <Titol petit="Exportació">Exportar qualificacions</Titol>
      <p className="mb-4">Cada llibre té quatre fulls: <strong>Qualificacions</strong> (amb fórmules d'Excel), <strong>Progrés</strong>, <strong>Historial d'intents</strong> i <strong>Evidències d'avaluació</strong>. L'alumnat s'ordena per primer cognom, segon cognom i nom. Els fitxers es generen en aquest navegador: les dades no passen per cap altre servei.</p>
      <div className="flex flex-wrap gap-2 mb-4">
        {["A", "B", "C"].map((c) => <button key={c} className="btn btn-primari" disabled={Boolean(ocupat)} onClick={() => una(c)}>{ocupat === c ? "Generant…" : `Qualificacions_4ESO_${c}.xlsx`}</button>)}
        <button className="btn btn-secundari" disabled={Boolean(ocupat)} onClick={totes}>{ocupat === "zip" ? "Generant…" : "Les tres classes (ZIP)"}</button>
      </div>
      {error && <Avis>{error}</Avis>}{ok && <Avis tipus="ok">{ok}</Avis>}
      <Avis tipus="alerta">Els fitxers contenen dades personals. Desa'ls en un espai del centre i no els enviïs per canals no segurs.</Avis>
    </div>
  );
}
