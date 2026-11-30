import { Link } from "react-router-dom";
import { Titol } from "../../components/ui.tsx";

export default function Privacitat() {
  return (
    <main id="contingut" className="max-w-3xl mx-auto px-4 py-10">
      <Titol petit="Informació per a l'alumnat i les famílies">Tractament de dades</Titol>
      <div className="lectura space-y-4">
        <p><strong>Responsable:</strong> Institut d'Alpicat (Departament d'Educació), a través de la professora de la matèria, com a activitat d'aula de Ciències socials de 4t d'ESO.</p>
        <p><strong>Finalitat:</strong> permetre l'accés a l'activitat Expedient 1931, desar el progrés i avaluar els tests segons els criteris explicats a l'alumnat.</p>
        <p><strong>Dades que es tracten (mínimes):</strong> nom i cognoms, correu electrònic de l'institut, classe (A, B o C), progrés a les activitats, respostes i notes dels tests, notes del quadern, data del primer accés i de la darrera activitat.</p>
        <p><strong>Què NO es fa:</strong> no es fa servir la càmera ni el micròfon, no es fan captures de pantalla, no es controla si canvies de pestanya, no hi ha publicitat ni analítica de tercers, i les dades no es comparteixen amb serveis d'intel·ligència artificial.</p>
        <p><strong>On es desen:</strong> en un projecte de Supabase allotjat a la Unió Europea. L'accés a les dades de tot el grup només el té la professora. Cada alumne només pot veure les seves dades.</p>
        <p><strong>Conservació:</strong> fins al final del curs escolar. Després la professora exporta les qualificacions per a l'expedient acadèmic i esborra les dades de l'aplicació.</p>
        <p><strong>Drets:</strong> podeu demanar l'accés, la rectificació o la supressió de les dades a la professora (<a className="text-sepia underline" href="mailto:gemmacullere@insalpicat.cat">gemmacullere@insalpicat.cat</a>) o a la direcció del centre.</p>
        <p>Aquest dispositiu només desa la sessió d'accés i les preferències d'accessibilitat.</p>
      </div>
      <Link to="/" className="btn btn-secundari mt-8">Torna a la portada</Link>
    </main>
  );
}
