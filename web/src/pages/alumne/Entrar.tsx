import { useEffect, useRef, useState, type FormEvent } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { supabase, configurat } from "../../lib/supabase.ts";
import { funcio } from "../../lib/api.ts";
import { AppError, MISSATGES, missatge } from "../../lib/errors.ts";
import { EMAIL_RE } from "../../lib/excel/validacio.ts";
import { useSessio } from "../../context/Sessio.tsx";
import { Avis } from "../../components/ui.tsx";

const ESPERA_REENVIAMENT = 60;

export default function Entrar() {
  const { sessio, rol, recarregaRol } = useSessio();
  const nav = useNavigate();
  const [fase, setFase] = useState<"correu" | "codi">("correu");
  const [email, setEmail] = useState("");
  const [codi, setCodi] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [enviant, setEnviant] = useState(false);
  const [compte, setCompte] = useState(0);
  const codiRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (compte <= 0) return;
    const t = window.setTimeout(() => setCompte((c) => c - 1), 1000);
    return () => window.clearTimeout(t);
  }, [compte]);
  useEffect(() => { if (fase === "codi") codiRef.current?.focus(); }, [fase]);

  if (sessio && rol) return <Navigate to={rol === "admin" ? "/admin" : "/tauler"} replace />;

  const demanaCodi = async (ev?: FormEvent) => {
    ev?.preventDefault();
    const e = email.trim().toLowerCase();
    setError(null); setInfo(null);
    if (!EMAIL_RE.test(e)) { setError(MISSATGES.FORMAT); return; }
    setEnviant(true);
    try {
      await funcio("enviar-codi", { email: e });
      setFase("codi"); setCompte(ESPERA_REENVIAMENT);
      setInfo(`T'hem enviat un codi de 6 xifres a ${e}. Pot trigar un minut; mira també la carpeta de correu brossa.`);
    } catch (err) {
      setError(missatge(err));
      if (err instanceof AppError && err.code === "ESPERA") { setFase("codi"); setCompte(ESPERA_REENVIAMENT); }
    } finally { setEnviant(false); }
  };

  const verifica = async (ev: FormEvent) => {
    ev.preventDefault();
    setError(null);
    const t = codi.replace(/\D/g, "");
    if (t.length !== 6) { setError("El codi ha de tenir 6 xifres."); return; }
    setEnviant(true);
    try {
      const { error: e } = await supabase.auth.verifyOtp({ email: email.trim().toLowerCase(), token: t, type: "email" });
      if (e) {
        const st = (e as { status?: number }).status;
        setError(st === 429 ? MISSATGES.LIMIT : /expired|invalid/i.test(e.message)
          ? "El codi no és correcte o ha caducat. Revisa'l o demana'n un de nou."
          : /fetch|network/i.test(e.message) ? MISSATGES.XARXA : "No s'ha pogut validar el codi. Torna-ho a provar.");
        return;
      }
      await recarregaRol();
      let vist = false; try { vist = localStorage.getItem("expedient1931:instruccions") === "1"; } catch { /* res */ }
      nav(vist ? "/tauler" : "/instruccions", { replace: true });
    } catch { setError(MISSATGES.XARXA); }
    finally { setEnviant(false); }
  };

  return (
    <main id="contingut" className="max-w-lg mx-auto px-4 py-12">
      <div className="fitxa p-6 md:p-8">
        <p className="font-display text-sepia uppercase tracking-widest text-sm">Control d'accés a l'arxiu</p>
        <h1 className="text-3xl mb-4">Identifica't</h1>
        {!configurat && <Avis tipus="alerta">Aquesta instal·lació encara no està connectada a Supabase (falten les variables VITE_SUPABASE_URL i VITE_SUPABASE_ANON_KEY).</Avis>}
        {fase === "correu" ? (
          <form onSubmit={demanaCodi} noValidate>
            <label htmlFor="email" className="etiqueta">Correu electrònic de l'institut</label>
            <input id="email" type="email" autoComplete="email" inputMode="email" className="camp" value={email}
              onChange={(e) => setEmail(e.target.value)} required aria-describedby="email-ajuda" />
            <p id="email-ajuda" className="text-sm text-ink-2 mt-1">Rebràs un codi de 6 xifres. No cal cap contrasenya.</p>
            {error && <Avis>{error}</Avis>}
            <button className="btn btn-primari w-full mt-4" disabled={enviant}>{enviant ? "Enviant…" : "Envia'm el codi"}</button>
          </form>
        ) : (
          <form onSubmit={verifica} noValidate>
            {info && <Avis tipus="info">{info}</Avis>}
            <label htmlFor="codi" className="etiqueta">Codi de verificació</label>
            <input id="codi" ref={codiRef} className="camp text-2xl tracking-[0.5em] text-center font-display" inputMode="numeric"
              autoComplete="one-time-code" maxLength={6} pattern="[0-9]{6}" value={codi}
              onChange={(e) => setCodi(e.target.value.replace(/\D/g, "").slice(0, 6))} aria-describedby="codi-ajuda" />
            <p id="codi-ajuda" className="text-sm text-ink-2 mt-1">El codi caduca al cap d'uns minuts.</p>
            {error && <Avis>{error}</Avis>}
            <button className="btn btn-primari w-full mt-4" disabled={enviant || codi.length !== 6}>{enviant ? "Comprovant…" : "Entra"}</button>
            <div className="flex flex-wrap justify-between gap-2 mt-4 text-sm">
              <button type="button" className="underline text-sepia disabled:text-ink-2 disabled:no-underline" disabled={compte > 0 || enviant} onClick={() => demanaCodi()}>
                {compte > 0 ? `Podràs demanar un altre codi d'aquí a ${compte} s` : "Envia un codi nou"}
              </button>
              <button type="button" className="underline" onClick={() => { setFase("correu"); setCodi(""); setError(null); setInfo(null); }}>Canvia el correu</button>
            </div>
          </form>
        )}
      </div>
      <p className="mt-4 text-sm"><Link to="/" className="underline">← Torna a la portada</Link> · <Link to="/privacitat" className="underline">Tractament de dades</Link></p>
    </main>
  );
}
