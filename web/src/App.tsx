import { lazy, Suspense } from "react";
import { HashRouter, Navigate, Route, Routes } from "react-router-dom";
import { SessioProvider } from "./context/Sessio.tsx";
import { Carregant } from "./components/ui.tsx";
import Portada from "./pages/alumne/Portada.tsx";
import Entrar from "./pages/alumne/Entrar.tsx";
import Privacitat from "./pages/alumne/Privacitat.tsx";
import AreaAlumne from "./pages/alumne/AreaAlumne.tsx";
import Tauler from "./pages/alumne/Tauler.tsx";
import Instruccions from "./pages/alumne/Instruccions.tsx";
import Avaluacio from "./pages/alumne/Avaluacio.tsx";
import MissioAlumne from "./pages/alumne/MissioAlumne.tsx";
import Test from "./pages/alumne/Test.tsx";
import Resultat from "./pages/alumne/Resultat.tsx";
import Final from "./pages/alumne/Final.tsx";
import Quadern from "./pages/alumne/Quadern.tsx";
import Glossari from "./pages/alumne/Glossari.tsx";
import Cronologia from "./pages/alumne/Cronologia.tsx";
import Espai from "./pages/alumne/Espai.tsx";
import Completat from "./pages/alumne/Completat.tsx";

// El panell d'administració es carrega a part (l'alumnat no el descarrega).
const EntrarAdmin = lazy(() => import("./pages/admin/EntrarAdmin.tsx"));
const AreaAdmin = lazy(() => import("./pages/admin/AreaAdmin.tsx"));
const TaulerAdmin = lazy(() => import("./pages/admin/Tauler.tsx"));
const Acces = lazy(() => import("./pages/admin/Acces.tsx"));
const Alumnes = lazy(() => import("./pages/admin/Alumnes.tsx"));
const FitxaAlumne = lazy(() => import("./pages/admin/FitxaAlumne.tsx"));
const Importar = lazy(() => import("./pages/admin/Importar.tsx"));
const Preguntes = lazy(() => import("./pages/admin/Preguntes.tsx"));
const FinalLlindars = lazy(() => import("./pages/admin/FinalLlindars.tsx"));
const Previsualitzar = lazy(() => import("./pages/admin/Previsualitzar.tsx"));
const Exportar = lazy(() => import("./pages/admin/Exportar.tsx"));
const Registre = lazy(() => import("./pages/admin/Registre.tsx"));

export default function App() {
  return (
    <SessioProvider>
      <HashRouter>
        <Suspense fallback={<Carregant />}>
          <Routes>
            <Route path="/" element={<Portada />} />
            <Route path="/entrar" element={<Entrar />} />
            <Route path="/privacitat" element={<Privacitat />} />
            <Route element={<AreaAlumne />}>
              <Route path="/tauler" element={<Tauler />} />
              <Route path="/instruccions" element={<Instruccions />} />
              <Route path="/avaluacio" element={<Avaluacio />} />
              <Route path="/missio/:id" element={<MissioAlumne />} />
              <Route path="/test/:intent" element={<Test />} />
              <Route path="/resultat/:intent" element={<Resultat />} />
              <Route path="/final" element={<Final />} />
              <Route path="/quadern" element={<Quadern />} />
              <Route path="/glossari" element={<Glossari />} />
              <Route path="/cronologia" element={<Cronologia />} />
              <Route path="/espai" element={<Espai />} />
              <Route path="/completat" element={<Completat />} />
            </Route>
            <Route path="/admin/entrar" element={<EntrarAdmin />} />
            <Route path="/admin" element={<AreaAdmin />}>
              <Route index element={<TaulerAdmin />} />
              <Route path="acces" element={<Acces />} />
              <Route path="alumnes" element={<Alumnes />} />
              <Route path="alumnes/:id" element={<FitxaAlumne />} />
              <Route path="importar" element={<Importar />} />
              <Route path="preguntes" element={<Preguntes />} />
              <Route path="final" element={<FinalLlindars />} />
              <Route path="previsualitzar" element={<Previsualitzar />} />
              <Route path="exportar" element={<Exportar />} />
              <Route path="registre" element={<Registre />} />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </HashRouter>
    </SessioProvider>
  );
}
