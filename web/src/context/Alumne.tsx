import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { supabase } from "../lib/supabase.ts";
import { ACCES_TANCAT_EVENT, rpc } from "../lib/api.ts";
import { AppError, missatge } from "../lib/errors.ts";
import type { EstatAlumne } from "../lib/tipus.ts";

type Ctx = {
  estat: EstatAlumne | null; error: string | null; tancat: boolean;
  refresca: () => Promise<EstatAlumne | null>;
};
const AlumneCtx = createContext<Ctx>({ estat: null, error: null, tancat: false, refresca: async () => null });

const INTERVAL_OBERT = 15000;   // comprovació periòdica mentre s'hi treballa
const INTERVAL_TANCAT = 30000;  // comprovació per detectar la reobertura

export function AlumneProvider({ children }: { children: ReactNode }) {
  const [estat, setEstat] = useState<EstatAlumne | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [tancat, setTancat] = useState(false);
  const tancatRef = useRef(false);

  const marcaTancat = useCallback((v: boolean) => { tancatRef.current = v; setTancat(v); }, []);

  const refresca = useCallback(async () => {
    try {
      const e = await rpc<EstatAlumne>("get_my_state");
      setEstat(e); setError(null); marcaTancat(!e.access.open);
      return e;
    } catch (err) {
      if (err instanceof AppError && err.code === "ACCES_TANCAT") { marcaTancat(true); return null; }
      setError(missatge(err)); return null;
    }
  }, [marcaTancat]);

  const comprova = useCallback(async () => {
    try {
      const r = await rpc<{ open: boolean; active: boolean }>("check_access");
      if (!r.open || !r.active) marcaTancat(true);
      else if (tancatRef.current) { marcaTancat(false); await refresca(); }
    } catch (err) {
      if (err instanceof AppError && ["ALUMNE_DESACTIVAT", "NO_ALUMNE"].includes(err.code)) setError(err.message);
      // Error de xarxa: no es tanca la sessió; es tornarà a provar.
    }
  }, [marcaTancat, refresca]);

  useEffect(() => { refresca(); }, [refresca]);

  // Comprovació periòdica (també cobreix el final de les franges programades).
  useEffect(() => {
    const id = window.setInterval(comprova, tancat ? INTERVAL_TANCAT : INTERVAL_OBERT);
    const vis = () => { if (document.visibilityState === "visible") comprova(); };
    document.addEventListener("visibilitychange", vis);
    return () => { window.clearInterval(id); document.removeEventListener("visibilitychange", vis); };
  }, [comprova, tancat]);

  // Tancament gairebé immediat: canvis a class_access via Realtime.
  const classe = estat?.student.class_id;
  useEffect(() => {
    if (!classe) return;
    const canal = supabase.channel(`acces-${classe}`)
      .on("postgres_changes", { event: "UPDATE", schema: "public", table: "class_access", filter: `class_id=eq.${classe}` }, () => comprova())
      .subscribe();
    return () => { supabase.removeChannel(canal); };
  }, [classe, comprova]);

  // Qualsevol crida que respongui ACCES_TANCAT tanca la interfície.
  useEffect(() => {
    const f = () => marcaTancat(true);
    window.addEventListener(ACCES_TANCAT_EVENT, f);
    return () => window.removeEventListener(ACCES_TANCAT_EVENT, f);
  }, [marcaTancat]);

  const v = useMemo(() => ({ estat, error, tancat, refresca }), [estat, error, tancat, refresca]);
  return <AlumneCtx.Provider value={v}>{children}</AlumneCtx.Provider>;
}
export const useAlumne = () => useContext(AlumneCtx);
