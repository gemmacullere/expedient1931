import { Link } from "react-router-dom";
import { Titol } from "../../components/ui.tsx";

export default function Instruccions() {
  try { localStorage.setItem("expedient1931:instruccions", "1"); } catch { /* res */ }
  return (
    <article className="max-w-3xl">
      <Titol petit="Abans de començar">Instruccions per a investigadors</Titol>
      <div className="lectura space-y-4">
        <p>L'expedient té <strong>sis missions</strong>. Cada missió s'obre quan superes l'anterior. Dins de cada missió trobaràs una narració, objectius, documents de l'arxiu, activitats i un test de 10 preguntes.</p>
        <ol className="list-decimal pl-6 space-y-2">
          <li><strong>Llegeix i observa.</strong> Obre cada document: mira'n la data, l'autoria i el context.</li>
          <li><strong>Resol les activitats.</strong> Pots repetir-les tantes vegades com vulguis i demanar pistes. No compten per a la nota, però cal completar-les per fer el test.</li>
          <li><strong>Pren notes</strong> al quadern d'investigació. Les notes es desen automàticament.</li>
          <li><strong>Fes el test de la missió.</strong> Cal un 7 per superar-la. Si no el superes, pots tornar-ho a provar.</li>
          <li>Quan hagis superat les sis missions, la professora obrirà el <strong>test final</strong>.</li>
        </ol>
        <p>Tot el progrés es desa al servidor. Si tanques el navegador, continuaràs on ho havies deixat, també si estaves fent un test.</p>
        <p>Si la professora tanca l'accés de la classe, veuràs un avís i podràs continuar en la propera sessió.</p>
      </div>
      <div className="flex flex-wrap gap-3 mt-8">
        <Link to="/avaluacio" className="btn btn-primari">Com s'avalua?</Link>
        <Link to="/tauler" className="btn btn-secundari">Vés al tauler</Link>
      </div>
    </article>
  );
}
