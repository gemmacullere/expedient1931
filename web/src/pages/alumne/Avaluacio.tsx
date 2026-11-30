import { Link } from "react-router-dom";
import { Titol } from "../../components/ui.tsx";
import { calculaQualificacio, fmt2 } from "../../lib/notes.ts";

export default function Avaluacio() {
  const ex = calculaQualificacio([8, 7, 9, 6, 7, 8], (24 / 30) * 10);
  return (
    <article className="max-w-3xl">
      <Titol petit="Normes de l'expedient">Com s'avalua la investigació?</Titol>
      <div className="lectura space-y-4">
        <h2 className="text-xl">Tests de missió</h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>Cada test té 10 preguntes amb 4 opcions. L'ordre de les preguntes i de les opcions canvia a cada intent.</li>
          <li>Per superar la missió cal treure un <strong>7 o més</strong>. Pots fer tots els intents que necessitis.</li>
          <li><strong>Per a la nota només compta el primer intent completat</strong> de cada missió. Els altres serveixen per aprendre i per desbloquejar la missió següent.</li>
          <li>Després de cada intent veuràs la nota, quines preguntes has fallat, què havies respost i quins temes has de repassar. No es mostra la resposta correcta: l'has de trobar tu repassant els documents.</li>
        </ul>
        <h2 className="text-xl">Test final</h2>
        <ul className="list-disc pl-6 space-y-1">
          <li>30 preguntes noves (5 de cada missió) que relacionen continguts.</li>
          <li><strong>Un sol intent.</strong> Abans de lliurar-lo podràs revisar totes les respostes.</li>
          <li>Durant el test final no es pot consultar el glossari, el quadern ni els continguts.</li>
        </ul>
        <h2 className="text-xl">La qualificació</h2>
        <p className="fitxa p-4 font-sans">Nota = (mitjana dels primers intents de les 6 missions) × 0,40 + (nota del test final sobre 10) × 0,60</p>
        <p><strong>Exemple:</strong> primers intents 8, 7, 9, 6, 7 i 8 (mitjana {fmt2(ex.mitjanaMissions)}) i 24 encerts de 30 al final ({fmt2(ex.finalSobre10)}):
          {" "}{fmt2(ex.mitjanaMissions)} × 0,40 + {fmt2(ex.finalSobre10)} × 0,60 = <strong>{fmt2(ex.nota)}</strong>.</p>
        <p>Mentre falti alguna prova no hi ha nota definitiva. Una prova pendent no compta com un zero.</p>
      </div>
      <Link to="/tauler" className="btn btn-primari mt-8">Comença la investigació</Link>
    </article>
  );
}
