import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { rpc } from "../../lib/api.ts";
import { AppError, missatge } from "../../lib/errors.ts";
import type { Missio, ResultatActivitat } from "../../lib/tipus.ts";
import ReproductorMissio from "../../components/ReproductorMissio.tsx";
import { Avis, Carregant } from "../../components/ui.tsx";
import { useAlumne } from "../../context/Alumne.tsx";

export default function MissioAlumne() {
  const id = Number(useParams().id);
  const nav = useNavigate();
  const { refresca } = useAlumne();
  const [m, setM] = useState<Missio | null>(null);
  const [error, setError] = useState<string | null>(null);
  const ultimPas = useRef(-1);

  useEffect(() => {
    setM(null); setError(null);
    rpc<Missio>("get_mission", { p_mission_id: id }).then(setM).catch((e) => {
      if (e instanceof AppError && e.code === "TEST_EN_CURS") { refresca().then((s) => s?.open_attempt && nav(`/test/${s.open_attempt.id}`)); }
      setError(missatge(e));
    });
  }, [id]); // eslint-disable-line

  if (error) return <Avis>{error}</Avis>;
  if (!m) return <Carregant />;
  return (
    <ReproductorMissio key={m.id} missio={m}
      corregeix={async (aid, r) => {
        const res = await rpc<ResultatActivitat>("submit_activity", { p_activity_id: aid, p_response: r });
        if (res.mission_activities_done) refresca();
        return res;
      }}
      onObreFont={(fid) => { rpc("mark_source_seen", { p_source_id: fid }).catch(() => {}); }}
      onPas={(p) => { if (p !== ultimPas.current) { ultimPas.current = p; rpc("save_resume", { p_mission_id: id, p_step: p }).catch(() => {}); } }}
      onNota={async (t) => { await rpc("save_note", { p_mission_id: id, p_body: t }); }}
      onTest={async () => {
        try {
          const intent = await rpc<string>("start_quiz", { p_mission_id: id });
          await refresca();
          nav(`/test/${intent}`);
        } catch (e) { throw new Error(missatge(e)); }
      }} />
  );
}
