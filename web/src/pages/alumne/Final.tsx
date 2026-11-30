import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { rpc } from "../../lib/api.ts";
import { missatge } from "../../lib/errors.ts";
import { fmt2 } from "../../lib/notes.ts";
import { useAlumne } from "../../context/Alumne.tsx";
import { Avis, Modal, Titol } from "../../components/ui.tsx";

export default function Final() {
  const { estat, refresca } = useAlumne();
  const nav = useNavigate();
  const [confirma, setConfirma] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [iniciant, setIniciant] = useState(false);
  useEffect(() => { refresca(); }, [refresca]);
  if (!estat?.final) return null;
  const f = estat.final;

  const comenca = async () => {
    setIniciant(true); setError(null);
    try { const id = await rpc<string>("start_final_exam"); await refresca(); nav(`/test/${id}`); }
    catch (e) { setError(missatge(e)); setConfirma(false); } finally { setIniciant(false); }
  };

  let cos;
  if (estat.open_attempt?.quiz_type === "final") {
    cos = <Link className="btn btn-primari" to={`/test/${estat.open_attempt.id}`}>Continua el test final</Link>;
  } else if (!f.all_missions_passed) {
    cos = <Avis tipus="info">Per fer el test final cal haver superat les sis missions. <Link className="underline" to="/tauler">Torna al tauler</Link></Avis>;
  } else if (!estat.access.final_exam_enabled) {
    cos = (<div className="carpeta p-6 text-center">
      <p className="segell text-warn mb-3">En espera</p>
      <p className="lectura">Has superat totes les missions. El test final s'obrirà quan la professora l'activi per a la teva classe. Aquesta pàgina es pot deixar oberta: torna-la a carregar més tard.</p>
    </div>);
  } else if (f.submitted && !f.retry_authorized) {
    cos = <Avis tipus="ok">Ja has lliurat el test final. <Link className="underline" to="/completat">Veure l'expedient completat</Link></Avis>;
  } else {
    cos = (<>
      {f.retry_authorized && <Avis tipus="info">La professora t'ha autoritzat excepcionalment un nou intent. L'intent anterior es conserva.</Avis>}
      <button className="btn btn-primari text-lg" onClick={() => setConfirma(true)}>Comença el test final</button>
    </>);
  }

  return (
    <div className="max-w-3xl">
      <Titol petit="Darrer expedient">Test final</Titol>
      <div className="fitxa p-5 lectura mb-6 space-y-2">
        <p><strong>30 preguntes</strong> noves, 5 de cada missió, que relacionen el que has investigat.</p>
        <p><strong>Un sol intent.</strong> Les respostes es desen a mesura que les marques i, si es tanca el navegador, podràs continuar el mateix intent.</p>
        <p>Abans de lliurar veuràs una pantalla de revisió. Durant el test no es pot consultar el glossari, el quadern ni els continguts.</p>
        <p>Llindar de superació: <strong>{fmt2(f.pass_threshold)}</strong>. El test final val el 60 % de la qualificació.</p>
      </div>
      {cos}
      {error && <Avis>{error}</Avis>}
      <Modal obert={confirma} titol="Començar el test final?" onTanca={() => setConfirma(false)}
        peu={<><button className="btn btn-secundari" onClick={() => setConfirma(false)}>Encara no</button>
          <button className="btn btn-primari" onClick={comenca} disabled={iniciant}>{iniciant ? "Preparant…" : "Comença"}</button></>}>
        <p>Només tens un intent. Assegura't que tens temps (uns 40 minuts) i una connexió estable.</p>
      </Modal>
    </div>
  );
}
