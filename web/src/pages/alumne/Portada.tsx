import { Link } from "react-router-dom";
import { useSessio } from "../../context/Sessio.tsx";

export default function Portada() {
  const { sessio, rol } = useSessio();
  const desti = sessio ? (rol === "admin" ? "/admin" : "/tauler") : "/entrar";
  return (
    <main id="contingut" className="max-w-4xl mx-auto px-4 py-10 md:py-16">
      <div className="carpeta p-6 md:p-10 relative overflow-hidden">
        <p className="segell text-stamp absolute right-6 top-6 text-sm md:text-base">Confidencial</p>
        <p className="font-display text-sepia tracking-widest uppercase">Arxiu Històric · Secció 1931-1936</p>
        <h1 className="text-4xl md:text-6xl mt-2 mb-2">EXPEDIENT 1931</h1>
        <p className="font-display text-xl md:text-2xl text-ink-2 mb-8">Els secrets de la Segona República</p>
        <div className="lectura max-w-2xl space-y-4">
          <p>Una caixa d'arxiu ha aparegut plena de fotografies, diaris, cartells i documents oficials de 1931 a 1936. Ningú no els ha ordenat. Ningú no ha escrit encara la seva història.</p>
          <p>Tu formes part del nou equip d'investigació. En sis missions hauràs d'examinar les fonts, contrastar-les i resoldre l'enigma: com va néixer la Segona República, què va intentar canviar, què va passar a Catalunya i per què el país va arribar dividit al juliol de 1936.</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to={desti} className="btn btn-primari text-lg">{sessio ? "Continua la investigació" : "Entra a l'arxiu"}</Link>
          <Link to="/privacitat" className="btn btn-secundari">Tractament de dades</Link>
        </div>
      </div>
      <p className="text-sm text-ink-2 mt-6">4t d'ESO · Institut d'Alpicat · Ciències socials: Geografia i Història.
        <Link to="/admin/entrar" className="ml-3 underline">Accés professorat</Link></p>
    </main>
  );
}
