import { Link } from "react-router-dom";
import { useAlumne } from "../../context/Alumne.tsx";
import { Titol } from "../../components/ui.tsx";

export default function Completat() {
  const { estat } = useAlumne();
  const fet = estat?.final?.submitted;
  return (
    <div className="max-w-3xl">
      <div className="carpeta p-8 text-center">
        <p className="segell text-ok text-2xl mb-6">{fet ? "Expedient tancat" : "Expedient en curs"}</p>
        <Titol>{fet ? "Investigació completada" : "Encara queda feina a l'arxiu"}</Titol>
        <div className="lectura space-y-3 text-left">
          {fet ? <>
            <p>Has reconstruït la història de la Segona República: el canvi de règim de 1931, les reformes del primer bienni, l'autogovern de Catalunya, el gir conservador i la revolució de 1934, i el Front Popular fins al juliol de 1936.</p>
            <p>Un historiador no acaba mai del tot la seva feina: les fonts sempre admeten noves preguntes. Però ara ja saps com fer-les-hi.</p>
          </> : <p>Torna al tauler per continuar amb les missions pendents.</p>}
        </div>
        <div className="flex flex-wrap gap-3 justify-center mt-8">
          <Link className="btn btn-primari" to="/espai">El meu espai</Link>
          <Link className="btn btn-secundari" to="/tauler">Tauler</Link>
        </div>
      </div>
    </div>
  );
}
