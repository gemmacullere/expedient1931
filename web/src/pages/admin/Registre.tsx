import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase.ts";
import { dataHora } from "../../lib/dates.ts";
import { Avis, Carregant, Titol } from "../../components/ui.tsx";

type L = { id: number; at: string; action: string; student_id: string | null; details: Record<string, unknown> };
const ACCIONS: Record<string, string> = {
  activar_classe: "Obrir classe", desactivar_classe: "Tancar classe", activar_test_final: "Activar test final", desactivar_test_final: "Desactivar test final",
  programar_sessio: "Programar franja", eliminar_sessio: "Eliminar franja", modificar_alumne: "Modificar alumne", canviar_correu: "Canviar correu",
  eliminar_alumne: "Eliminar alumne", importar_alumnes: "Importar alumnat", editar_pregunta: "Editar pregunta", modificar_llindar: "Modificar llindar",
  publicar_feedback_final: "Publicar resultats finals", retardar_feedback_final: "Ocultar resultats finals", autoritzar_nou_intent_final: "Autoritzar repetició del final",
  anullar_intent: "Anul·lar intent", reiniciar_progres: "Reiniciar progrés", desbloqueig_excepcional: "Desbloqueig excepcional",
};

export default function Registre() {
  const [l, setL] = useState<L[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    // Lectura directa permesa només a l'administradora per la política RLS admin_select.
    supabase.from("admin_audit_log").select("id, at, action, student_id, details").order("at", { ascending: false }).limit(300)
      .then(({ data, error: e }) => e ? setError("No s'ha pogut carregar el registre.") : setL(data as L[]));
  }, []);
  if (error) return <Avis>{error}</Avis>;
  if (!l) return <Carregant />;
  return (
    <div>
      <Titol petit="Traçabilitat">Registre d'auditoria</Titol>
      <p className="text-ink-2 mb-3">Darreres 300 accions administratives. El registre no es pot modificar des del panell.</p>
      <div className="overflow-x-auto"><table className="taula fitxa">
        <thead><tr><th>Data</th><th>Acció</th><th>Alumne</th><th>Detalls</th></tr></thead>
        <tbody>{l.map((x) => (
          <tr key={x.id}><td className="whitespace-nowrap">{dataHora(x.at)}</td><td>{ACCIONS[x.action] ?? x.action}</td>
            <td>{x.student_id ? <a className="underline text-sepia" href={`#/admin/alumnes/${x.student_id}`}>fitxa</a> : "—"}</td>
            <td className="text-xs break-all"><code>{JSON.stringify(x.details)}</code></td></tr>
        ))}</tbody>
      </table></div>
    </div>
  );
}
