# Pla de proves

Resultat de l'última execució (28-11-2026): **totes les proves superades.**

| Bloc | Eina | Proves | Resultat |
|---|---|---|---|
| Seguretat, progressió i avaluació a la base de dades | SQL sobre PostgreSQL 16 amb les migracions i el seed reals | 80 comprovacions | ✅ Totes superades |
| Lògica del frontend (notes, ordenació, Excel, dates) | Vitest | 26 proves | ✅ Totes superades |
| Recorregut complet de l'alumnat i de la professora | Playwright amb el build de producció i les funcions reals de la base de dades | 2 recorreguts, ~40 passos | ✅ Sense errors |
| Verificació del build publicable | `verificar-build.mjs` | Claus, correus, textos privats | ✅ Correcte (i falla, com ha de fer, si s'hi injecta una clau o una pregunta) |
| Fórmules dels llibres Excel | Recàlcul amb LibreOffice | Mitjanes, nota final, estats | ✅ Valors correctes |

## 1. Proves de la base de dades (`backend-privat/supabase/tests`)

S'executen amb `PGHOST=/tmp PGUSER=postgres ./scripts/provar-bd.sh` en un PostgreSQL local amb una simulació mínima dels rols de Supabase (`00_stub_supabase.sql`, que **no s'ha d'executar mai a Supabase**). Cada línia és una comprovació automàtica:

- ✅ Inicialment la classe A està tancada
- ✅ Una classe desactivada no pot accedir al contingut
- ✅ Una classe desactivada no pot començar tests
- ✅ Un alumne no pot obrir la seva classe
- ✅ L'administradora accedeix amb totes les classes desactivades
- ✅ Una classe activada pot accedir
- ✅ Es pot llegir la missió 1
- ✅ La missió 2 està bloquejada inicialment
- ✅ La classe B continua tancada (control independent)
- ✅ Una franja programada activa obre la classe B
- ✅ Desactivar la classe tanca també la franja en curs
- ✅ Un alumne no pot llegir les solucions dels tests
- ✅ Un alumne no pot llegir les solucions de les activitats
- ✅ Un alumne no veu cap fila de la taula d'alumnes (RLS)
- ✅ Un alumne no pot llegir les preguntes directament (RLS)
- ✅ Un alumne no pot modificar notes directament
- ✅ Un alumne no pot escriure el seu progrés directament
- ✅ Un alumne no pot cridar funcions de servei
- ✅ Un alumne no pot accedir al panell d'administració
- ✅ Un alumne només veu l'estat de la seva classe
- ✅ Un usuari anònim no pot cridar les RPC de l'alumnat
- ✅ No es pot fer el test sense completar les activitats
- ✅ Una resposta incorrecta no completa l'activitat
- ✅ Sense resposta no es revelen explicacions
- ✅ Activitat m1-a1 completada
- ✅ Activitat m1-a2 completada
- ✅ Activitat m1-a3 completada
- ✅ Activitat m1-a4 completada
- ✅ Activitat m1-a5 completada
- ✅ La missió 1 passa a activitats completades
- ✅ Tornar a començar recupera el mateix intent (sense duplicats)
- ✅ No es pot accedir als continguts durant el test
- ✅ No es pot consultar el glossari durant el test
- ✅ Les preguntes d'un intent no contenen cap indicador de resposta correcta
- ✅ El test té exactament 10 preguntes
- ✅ Les respostes es guarden i es recuperen
- ✅ Un test amb 6/10 té nota 6
- ✅ Un 6/10 no supera el test
- ✅ El primer intent és el computable
- ✅ Es mostren les 4 preguntes fallades
- ✅ El resultat no mostra la resposta correcta
- ✅ Un 6/10 no desbloqueja la missió següent
- ✅ Un doble lliurament és idempotent
- ✅ No es pot modificar un intent lliurat
- ✅ Es crea un segon intent
- ✅ Un test amb 7/10 el supera
- ✅ El segon intent no computa acadèmicament
- ✅ Un 7/10 desbloqueja la missió següent
- ✅ Els intents posteriors no modifiquen la nota del primer intent
- ✅ Una missió superada no es pot tornar a fer
- ✅ Sense totes les proves no es calcula cap qualificació (pendent, no zero)
- ✅ Les opcions apareixen en ordre aleatori entre intents
- ✅ Les preguntes apareixen en ordre aleatori entre intents
- ✅ La base de dades impedeix dos intents en curs simultanis
- ✅ Un alumne no pot accedir als resultats d'un company
- ✅ Un alumne no pot obrir l'intent d'un company
- ✅ La desactivació impedeix lliurar tests
- ✅ La desactivació bloqueja els alumnes ja connectats
- ✅ En reobrir, l'intent conserva les respostes acceptades abans del tancament
- ✅ El test final no es pot obrir abans que la professora l'activi
- ✅ El test final exigeix les sis missions superades
- ✅ El test final té 30 preguntes
- ✅ No es pot consultar el quadern durant el test final
- ✅ El feedback del final queda retingut fins que es publica
- ✅ Amb el feedback retingut no es mostra la nota
- ✅ El test final no es pot repetir sense autorització
- ✅ Nota del final: 24/30 = 8
- ✅ Es compten les preguntes sense respondre
- ✅ La qualificació acadèmica aplica 40% / 60%
- ✅ La mitjana de missions usa només els primers intents
- ✅ Autoritzar un nou intent exigeix un motiu
- ✅ L'intent autoritzat es registra però l'original es conserva com a computable
- ✅ Una autorització només val per a un intent
- ✅ Editar una pregunta crea la versió 2
- ✅ Els intents anteriors conserven la versió original
- ✅ Les operacions queden a l'historial d'auditoria
- ✅ L'exportació de la classe A només conté alumnat de la classe A
- ✅ El quadre de comandament compta l'alumnat
- ✅ La previsualització del test final no crea intents
- ✅ La previsualització no contamina les dades

## 2. Proves unitàries del frontend (`web/src/**/*.test.ts`)

`npm test` (també s'executen a GitHub Actions abans de cada publicació):

- **Qualificació:** 40 % / 60 %; precisió completa i arrodoniment només en mostrar (7,47); una prova pendent no compta com a zero; sense límit artificial (0 i 10); final sobre 10 a partir dels encerts.
- **Ordenació catalana:** primer cognom, segon cognom i nom, amb accents, ç i l·l (Alvarez < Àlvarez < Çanals < Coll < Col·lell < Olle < Ollé).
- **Injecció de fórmules:** neutralitza `=`, `+`, `-`, `@`, tabulador, retorn i variants d'amplada completa; no toca textos normals.
- **Importació:** capçaleres amb o sense accents; normalització de la classe («4t A» → A); errors per fila (nom, correu, classe, duplicats, fila d'exemple); hipervincles d'Excel; avís de correus existents.
- **Exportació:** quatre fulls; ordre alfabètic; fórmules reals; fila superior fixada i filtres; nota en blanc si falta una prova; injecció neutralitzada; historial i evidències complets.
- **Hores de Madrid:** conversió correcta a l'hivern (UTC+1) i a l'estiu (UTC+2).

## 3. Proves de punta a punta (`backend-privat/proves-e2e`)

Fan servir el web compilat i les funcions reals de la base de dades (només la capa HTTP de Supabase està simulada). Recorregut de l'alumnat:

1. Portada → entrada amb un correu no autoritzat (missatge genèric) → codi incorrecte (missatge clar) → codi correcte.
2. Instruccions → tauler (missió 1 disponible, la resta bloquejades).
3. Missió 1: narrativa, secció amb document i fitxa completa.
4. Activitat de classificació amb un error: marca l'element erroni, explica per què i deixa reintentar; després, totes correctes.
5. Test de missió: 5/10 → resultat «no superat», preguntes fallades amb la resposta triada i el tema de repàs, **sense la resposta correcta**; és l'intent que compta.
6. Segon intent: es tanca el navegador a mitja prova → el tauler ofereix «Continua el test» → es reprèn a la pregunta 5 amb 4 respostes desades → 10/10 → missió superada; aquest intent **no** compta.
7. Espai personal, glossari, cronologia, quadern.
8. Missió 5: gràfic de vots accessible.
9. **Tancament de la classe amb l'alumne connectat:** missatge de sessió finalitzada en 3,8 s (amb Realtime de Supabase és gairebé immediat) i **reobertura detectada automàticament**.
10. Vista de tauleta (768 px).

Recorregut de la professora: un compte d'alumne no pot entrar al panell; entrada de l'administradora; quadre de comandament; programació d'una franja (hora de Madrid); llista d'alumnat; fitxa amb respostes; anul·lació que exigeix motiu; preguntes; llindars; previsualització; descàrrega i lectura de la plantilla (la fila d'exemple es detecta); exportació d'un llibre i del ZIP; registre d'auditoria. Cap error de JavaScript.

## 4. Escenaris per provar manualment després de la instal·lació

| # | Escenari | Resultat esperat |
|---|---|---|
| 1 | Entrar amb un correu que no és a la llista | «Aquest correu no té accés ara mateix…», sense revelar si existeix |
| 2 | Entrar amb la classe tancada | El mateix missatge; no s'envia cap codi |
| 3 | Demanar dos codis seguits | El segon s'ha d'esperar 1 minut |
| 4 | Escriure un codi caducat o erroni | «El codi no és correcte o ha caducat…» |
| 5 | Perdre la connexió durant el test i tornar | Les respostes marcades hi són; es continua el mateix intent |
| 6 | Tancar la classe mentre l'alumnat treballa | Missatge de sessió finalitzada en pocs segons |
| 7 | Programar una franja de 5 minuts | La classe s'obre i es tanca sola |
| 8 | Fer un test de missió dues vegades | Només compta el primer a la fitxa i a l'Excel |
| 9 | Intentar fer el test final abans d'activar-lo | «El test final encara no està activat…» |
| 10 | Lliurar el final amb resultats no publicats | L'alumne veu «Test lliurat»; la professora veu la nota |
| 11 | Publicar els resultats del final | L'alumne veu la nota i les preguntes fallades |
| 12 | Autoritzar una repetició del final sense motiu | No es permet |
| 13 | Importar un Excel amb errors | Previsualització amb l'error a cada fila; no s'importen |
| 14 | Canviar el correu d'un alumne | El correu antic ja no rep codis; el nou sí |
| 15 | Eliminar un alumne | Cal escriure'n el correu; desapareix de la llista i de l'Excel |
| 16 | Exportar amb un alumne que té proves pendents | Nota final en blanc i estat «Pendent» |
| 17 | Obrir l'Excel i canviar una nota de missió | La mitjana i la nota final es recalculen |
| 18 | Navegar només amb el teclat (Tab, Espai, fletxes) | Totes les activitats i el test es poden completar |
| 19 | Activar «Redueix les animacions» i «Text més gran» | S'apliquen a tota l'aplicació |
| 20 | Revisar el codi font del web publicat | No hi ha solucions, correus ni claus secretes |

## Revisió pedagògica de les preguntes

La revisió dels 90 ítems és al paquet privat (`backend-privat/docs/REVISIO_PEDAGOGICA_PREGUNTES.md`), perquè inclou les respostes.
