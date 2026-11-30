import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "../lib/supabase.ts";
import { rpc } from "../lib/api.ts";

type Rol = "admin" | "alumne" | null;
type Ctx = { sessio: Session | null; rol: Rol; carregant: boolean; surt: () => Promise<void>; recarregaRol: () => Promise<void> };
const SessioCtx = createContext<Ctx>({ sessio: null, rol: null, carregant: true, surt: async () => {}, recarregaRol: async () => {} });

export function SessioProvider({ children }: { children: ReactNode }) {
  const [sessio, setSessio] = useState<Session | null>(null);
  const [rol, setRol] = useState<Rol>(null);
  const [carregant, setCarregant] = useState(true);

  const recarregaRol = useCallback(async () => {
    const { data } = await supabase.auth.getSession();
    setSessio(data.session);
    if (!data.session) { setRol(null); return; }
    try {
      // El rol es comprova sempre al servidor (no es confia en dades locals).
      const esAdmin = await rpc<boolean>("is_admin");
      setRol(esAdmin ? "admin" : "alumne");
    } catch {
      setRol("alumne");
    }
  }, []);

  useEffect(() => {
    recarregaRol().finally(() => setCarregant(false));
    const { data } = supabase.auth.onAuthStateChange((ev, s) => {
      setSessio(s);
      if (ev === "SIGNED_OUT") setRol(null);
    });
    return () => data.subscription.unsubscribe();
  }, [recarregaRol]);

  const surt = useCallback(async () => {
    await supabase.auth.signOut().catch(() => {});
    setSessio(null); setRol(null);
  }, []);

  const v = useMemo(() => ({ sessio, rol, carregant, surt, recarregaRol }), [sessio, rol, carregant, surt, recarregaRol]);
  return <SessioCtx.Provider value={v}>{children}</SessioCtx.Provider>;
}
export const useSessio = () => useContext(SessioCtx);
