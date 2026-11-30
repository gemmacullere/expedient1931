import { NavLink, Navigate, Outlet, useNavigate } from "react-router-dom";
import { useSessio } from "../../context/Sessio.tsx";
import { Carregant } from "../../components/ui.tsx";
import Preferencies from "../../components/Preferencies.tsx";

const SECCIONS = [
  ["", "Quadre de comandament"], ["acces", "Accés i horaris"], ["alumnes", "Alumnat"], ["importar", "Importar Excel"],
  ["preguntes", "Preguntes"], ["final", "Test final i llindars"], ["previsualitzar", "Previsualització"],
  ["exportar", "Exportar notes"], ["registre", "Registre d'auditoria"],
] as const;

export default function AreaAdmin() {
  const { sessio, rol, carregant, surt } = useSessio();
  const nav = useNavigate();
  if (carregant) return <Carregant />;
  if (!sessio) return <Navigate to="/admin/entrar" replace />;
  if (rol !== "admin") return <Navigate to="/admin/entrar?motiu=permisos" replace />;
  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[250px_1fr]">
      <a href="#contingut" className="sr-only focus:not-sr-only focus:absolute focus:p-2 focus:bg-card">Salta al contingut</a>
      <aside className="bg-ink text-paper p-4 lg:min-h-screen">
        <p className="font-display text-xl">EXPEDIENT 1931</p>
        <p className="text-sm opacity-80 mb-4">Panell de la professora</p>
        <nav aria-label="Administració">
          <ul className="flex lg:flex-col flex-wrap gap-1 text-sm">
            {SECCIONS.map(([to, t]) => (
              <li key={to}><NavLink end to={`/admin/${to}`} className={({ isActive }) =>
                `block rounded px-3 py-2 min-h-[40px] ${isActive ? "bg-paper text-ink font-bold" : "hover:bg-white/10"}`}>{t}</NavLink></li>
            ))}
          </ul>
        </nav>
        <div className="mt-6 flex flex-wrap gap-2 [&_.btn]:!text-paper [&_.btn]:!border-paper">
          <Preferencies />
          <button className="btn btn-secundari !min-h-[40px] text-sm" onClick={async () => { await surt(); nav("/admin/entrar"); }}>Tanca la sessió</button>
        </div>
      </aside>
      <main id="contingut" className="p-4 md:p-8 max-w-7xl"><Outlet /></main>
    </div>
  );
}
