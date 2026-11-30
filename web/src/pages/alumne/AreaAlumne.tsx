import { NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useSessio } from "../../context/Sessio.tsx";
import { AlumneProvider, useAlumne } from "../../context/Alumne.tsx";
import { Avis, Carregant } from "../../components/ui.tsx";
import { MISSATGES } from "../../lib/errors.ts";
import Preferencies from "../../components/Preferencies.tsx";

function Capcalera({ ambTest }: { ambTest: boolean }) {
  const { surt } = useSessio();
  const { estat } = useAlumne();
  const nav = useNavigate();
  const enllac = ({ isActive }: { isActive: boolean }) =>
    `px-3 py-2 rounded min-h-[44px] inline-flex items-center ${isActive ? "bg-sepia text-white" : "hover:bg-paper-2"}`;
  return (
    <header className="border-b-2 border-sepia bg-card/90">
      <a href="#contingut" className="sr-only focus:not-sr-only focus:absolute focus:p-2 focus:bg-card">Salta al contingut</a>
      <div className="max-w-6xl mx-auto px-4 py-2 flex flex-wrap items-center gap-2 justify-between">
        <div className="font-display text-xl text-sepia">EXPEDIENT 1931</div>
        {ambTest ? (
          <p className="text-sm font-bold text-stamp">Test en curs: el glossari, el quadern i els continguts no estan disponibles.</p>
        ) : (
          <nav aria-label="Navegació principal" className="flex flex-wrap gap-1 text-sm">
            <NavLink to="/tauler" className={enllac}>Tauler</NavLink>
            <NavLink to="/quadern" className={enllac}>Quadern</NavLink>
            <NavLink to="/glossari" className={enllac}>Glossari</NavLink>
            <NavLink to="/cronologia" className={enllac}>Cronologia</NavLink>
            <NavLink to="/espai" className={enllac}>El meu espai</NavLink>
          </nav>
        )}
        <div className="flex items-center gap-2 text-sm">
          {estat && <span className="hidden md:inline text-ink-2">{estat.student.first_name} · 4t {estat.student.class_id}</span>}
          <Preferencies />
          <button className="btn btn-secundari !min-h-[40px] text-sm" onClick={async () => { await surt(); nav("/"); }}>Surt</button>
        </div>
      </div>
    </header>
  );
}

export function AccesTancat() {
  const { surt } = useSessio();
  const nav = useNavigate();
  return (
    <main id="contingut" className="max-w-2xl mx-auto px-4 py-16 text-center">
      <p className="segell text-stamp text-2xl mb-6">Arxiu tancat</p>
      <h1 className="text-3xl mb-4">Sessió finalitzada</h1>
      <p className="lectura text-lg" role="alert">{MISSATGES.ACCES_TANCAT}</p>
      <p className="text-sm text-ink-2 mt-6">Aquesta pantalla es comprova automàticament: quan es torni a obrir l'accés, podràs continuar.</p>
      <button className="btn btn-secundari mt-6" onClick={async () => { await surt(); nav("/"); }}>Tanca la sessió</button>
    </main>
  );
}

function Contingut() {
  const { estat, error, tancat } = useAlumne();
  const loc = useLocation();
  if (tancat) return <AccesTancat />;
  if (error && !estat) return <main className="max-w-2xl mx-auto p-8"><Avis>{error}</Avis></main>;
  if (!estat) return <Carregant />;
  const ambTest = Boolean(estat.open_attempt) && loc.pathname.startsWith("/test/");
  return (
    <>
      <Capcalera ambTest={ambTest} />
      <main id="contingut" className="max-w-6xl mx-auto px-4 py-6">
        {error && <Avis>{error}</Avis>}
        <Outlet />
      </main>
    </>
  );
}

/** Àrea protegida de l'alumnat. */
export default function AreaAlumne() {
  const { sessio, rol, carregant } = useSessio();
  if (carregant) return <Carregant />;
  if (!sessio) return <Navigate to="/entrar" replace />;
  if (rol === "admin") return <Navigate to="/admin" replace />;
  return <AlumneProvider><Contingut /></AlumneProvider>;
}
