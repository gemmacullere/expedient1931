# Manual de la professora

Panell: `https://beprius.github.io/expedient1931/#/admin/entrar` (correu i contrasenya). També s'hi arriba des de l'enllaç «Accés professorat» de la portada. El panell sempre està disponible, encara que totes les classes estiguin tancades.

## Abans de la primera sessió

1. **Importa l'alumnat** (*Importar Excel*):
   - Descarrega la plantilla i omple una fila per alumne: Nom, Primer cognom, Segon cognom, Correu electrònic (el de l'institut) i Classe (A, B o C). Esborra la fila d'exemple.
   - Puja el fitxer: veuràs una **previsualització** amb els errors de cada fila (correu mal escrit, classe incorrecta, correus repetits…). Les files amb errors no s'importen. No es desa res fins que no premis *Importa*.
   - Si un correu ja existeix, pots triar entre no tocar-lo o actualitzar-ne el nom i la classe.
2. **Fes una prova** amb un compte de prova teu (afegeix-te com a alumne amb un altre correu teu a la classe que vulguis, obre l'accés i entra des d'una finestra privada).
3. Revisa els continguts i els tests a *Previsualització*: pots recórrer les missions i corregir activitats sense que es desi res ni es creï cap intent.

## A cada sessió

1. **Obre l'accés** de la classe a *Accés i horaris* (botó *Obre l'accés*), o programa-ho amb antelació amb una **franja** (obertura i tancament en hora de Madrid).
2. L'alumnat entra amb el seu correu i el **codi de 6 xifres** que rep. Si no el rep: que esperi un minut i en demani un altre, i que miri el correu brossa.
3. En acabar, **tanca l'accés**. L'alumnat connectat veu en pocs segons: «La sessió d'investigació ha finalitzat. El teu progrés s'ha desat. Podràs continuar quan la professora torni a habilitar l'accés.» Si una franja programada acaba, l'efecte és el mateix.
   - Tancar també acaba les franges que estiguin en curs.
   - Si un alumne estava fent un test, el test queda obert amb les respostes desades i el podrà continuar a la sessió següent.

## Seguiment

- **Quadre de comandament:** alumnes que han començat, missions superades, mitjanes del primer intent, percentatge de superació per missió, test final. Es pot filtrar per classe.
- **Alumnat:** cerca, filtre per classe, missió actual, darrera activitat. Des d'aquí pots afegir, editar, desactivar o eliminar alumnes.
- **Fitxa de l'alumne** (clic al nom): estat de cada missió, nota del primer intent, qualificació provisional, i **tots els intents** amb les respostes triades i la correcta (aquesta informació només la veus tu).

## Com s'avalua (recordatori)

- Activitats: formatives, repetibles, amb pistes. Cal completar les obligatòries per fer el test de cada missió.
- Test de missió: 10 preguntes; cal un 7 (configurable) per superar-la i desbloquejar la següent. Intents il·limitats. **Per a la nota només compta el primer intent completat.**
- Test final: 30 preguntes noves, un sol intent, només s'obre quan l'actives per a la classe.
- **Nota = mitjana dels primers intents de les 6 missions × 0,40 + nota del test final (sobre 10) × 0,60.** Es mostra amb 2 decimals, però es calcula amb tota la precisió. Si falta alguna prova, no hi ha nota definitiva (no es compta com a zero).

## Test final

1. Quan l'alumnat hagi superat les sis missions, activa el test final de la classe a *Accés i horaris* (casella *Test final activat*). La classe també ha d'estar oberta.
2. Per defecte, l'alumnat **no veu el resultat** del final: només «lliurat». Quan vulguis, publica'ls a *Test final i llindars → Publica els resultats*. Es poden tornar a ocultar.
3. **Repetició excepcional:** a la fitxa de l'alumne, *Autoritza nou intent final*, amb un motiu obligatori. L'intent original es conserva sempre i continua comptant per a la nota. Si el motiu justifica que compti el nou intent, anul·la primer l'intent original (també amb motiu): llavors comptarà el nou. (Anul·lar l'intent final, amb motiu, també permet a l'alumne tornar-lo a fer.)

## Situacions especials

| Situació | Què fer | Què passa |
|---|---|---|
| Un alumne ha fet un test en unes condicions anòmales | Fitxa → intent → *Anul·la* (amb motiu) | L'intent es conserva com a anul·lat i deixa de comptar; el pròxim intent que l'alumne lliuri passarà a ser el que compta. Si era l'únic superat, la missió torna a quedar pendent de test. |
| Un alumne nou arriba a mig projecte i cal saltar una missió | Fitxa → missió → *Desbloqueja* o *Obre el test* | Desbloqueig excepcional registrat al registre d'auditoria. |
| Cal començar de zero amb un alumne | Fitxa → *Reinicia el progrés* (amb motiu) | Esborra el progrés d'activitats; els intents es conserven anul·lats com a evidència. |
| Un alumne canvia de correu | Alumnat → *Edita* → correu | El correu antic deixa de servir per entrar. Queda registrat. |
| Un alumne marxa del centre | *Edita* → desmarca *Compte actiu* | No pot entrar, però es conserven les dades. *Elimina* l'esborra tot (cal escriure'n el correu per confirmar; no es pot desfer). |
| Vols canviar una pregunta | *Preguntes* → *Edita* | Es crea una versió nova. Els intents ja fets conserven la versió que es va respondre. |
| Vols canviar el llindar | *Test final i llindars* | Només afecta intents nous. |

Totes aquestes accions queden al **Registre d'auditoria**.

## Exportar qualificacions

*Exportar notes* genera `Qualificacions_4ESO_A.xlsx`, `_B` i `_C` (o un ZIP amb els tres). Cada llibre té:
1. **Qualificacions:** una fila per alumne (ordenada per primer cognom, segon cognom i nom), notes del primer intent de cada missió, mitjana, encerts del final, nota del final sobre 10 i **nota final** destacada. Les mitjanes i la nota final són **fórmules d'Excel**: si hi canvies un valor, es recalculen.
2. **Progrés:** primer accés, darrera activitat, activitats completades i estat de cada missió.
3. **Historial d'intents:** tots els intents, també els que no compten i els anul·lats.
4. **Evidències d'avaluació:** cada pregunta de cada intent amb la resposta de l'alumne i la correcta.

Els fitxers es generen al teu navegador; desa'ls en un espai segur del centre.

## Fi de curs

1. Exporta els tres llibres i desa'ls a l'espai del centre.
2. Tanca totes les classes.
3. Executa `backend-privat/supabase/admin/fi-de-curs.sql` al SQL Editor de Supabase: esborra l'alumnat, el progrés, els intents i els comptes d'accés de l'alumnat. Els continguts i les preguntes es mantenen per al curs següent.
4. Per al curs següent només cal tornar a importar l'alumnat.

## Si alguna cosa no funciona

Consulta la taula de problemes de [GUIA_SUPABASE.md](GUIA_SUPABASE.md#problemes-freqüents). Els registres de Supabase (*Logs*) mostren els errors d'enviament de correus i de les funcions.
