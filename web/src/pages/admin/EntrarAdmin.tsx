import { useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate, useSearchParams } from "react-router-dom";
import { supabase, configurat } from "../../lib/supabase.ts";
import { rpc } from "../../lib/api.ts";
import { MISSATGES } from "../../lib/errors.ts";
import { useSessio } from "../../context/Sessio.tsx";
import { Avis } from "../../components/ui.tsx";

export default function EntrarAdmin() {
  const { sessio, rol, recarregaRol, surt } = useSessio();
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [email, setEmail] = useState("");
  const [contrasenya, setContrasenya] = useState("");
  const [error, setError] = useState<string | null>(params.get("motiu") === "permisos" ? MISSATGES.NO_ADMIN : null);
  const [enviant, setEnviant] = useState(false);
  if (sessio && rol === "admin") return <Navigate to="/admin" replace />;

  const entra = async (ev: FormEvent) => {
    ev.preventDefault(); setError(null); setEnviant(true);
    try {
      if (sessio) await surt();
      const { error: e } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: contrasenya });
      if (e) {
        setError((e as { status?: number }).status === 429 ? MISSATGES.LIMIT : /fetch|network/i.test(e.message) ? MISSATGES.XARXA : "Correu o contrasenya incorrectes.");
        return;
      }
      // El rol es verifica al servidor: un compte que no sigui admin no pot entrar al panell.
      const esAdmin = await rpc<boolean>("is_admin").catch(() => false);
      if (!esAdmin) { await surt(); setError(MISSATGES.NO_ADMIN); return; }
      await recarregaRol(); setContrasenya("");
      nav("/admin", { replace: true });
    } finally { setEnviant(false); }
  };

  return (
    <main id="contingut" className="max-w-md mx-auto px-4 py-12">
      <form onSubmit={entra} className="fitxa p-6 md:p-8">
        <p className="font-display text-sepia uppercase tracking-widest text-sm">Accés restringit</p>
        <h1 className="text-3xl mb-4">Panell de la professora</h1>
        <label htmlFor="ae" className="etiqueta">Correu electrònic</label>
        <input id="ae" type="email" autoComplete="username" className="camp mb-3" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <label htmlFor="ap" className="etiqueta">Contrasenya</label>
        <input id="ap" type="password" autoComplete="current-password" className="camp" value={contrasenya} onChange={(e) => setContrasenya(e.target.value)} required />
        {!configurat && <Avis tipus="alerta">Aquesta instal·lació encara no està connectada a Supabase: reviseu les variables VITE_SUPABASE_URL (ha de començar per https:// i acabar en .supabase.co) i VITE_SUPABASE_ANON_KEY, i torneu a publicar.</Avis>}
        {error && <Avis>{error}</Avis>}
        <button className="btn btn-primari w-full mt-4" disabled={enviant}>{enviant ? "Comprovant…" : "Entra"}</button>
        <p className="text-xs text-ink-2 mt-4">Si has oblidat la contrasenya, restableix-la des del Dashboard de Supabase (Authentication → Users). Consulta el manual de la professora.</p>
      </form>
      <p className="mt-4 text-sm"><Link to="/" className="underline">← Portada</Link></p>
    </main>
  );
}
