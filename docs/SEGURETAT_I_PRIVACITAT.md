# Seguretat i privacitat

## Resum

| Requisit | Com es compleix |
|---|---|
| Respostes correctes fora del frontend | Les solucions són a l'esquema `privat` de Postgres, que l'API no exposa. El build falla si hi detecta textos de preguntes o solucions. |
| Cap indicador de resposta correcta durant el test | `get_attempt` només envia enunciat i opcions; `save_answer` respon només «desat». |
| Correcció al servidor | `submit_attempt` corregeix, posa la nota i desbloqueja de manera atòmica. L'alumnat no pot escriure cap taula. |
| No es mostra mai la resposta correcta a l'alumnat | El resultat inclou les preguntes fallades, la resposta triada i el tema de repàs. |
| Intents lliurats bloquejats | Un intent lliurat no es pot modificar (`INTENT_LLIURAT`). |
| Primer intent per a la nota | Índex únic parcial a la base de dades: només pot haver-hi un intent que compti per prova. |
| Cap credencial d'administració al repositori | La contrasenya només s'escriu al formulari de Supabase. El rol `admin` només s'assigna per SQL des del Dashboard. L'únic correu de la professora que apareix al web és el de contacte del centre (gemmacullere@insalpicat.cat); cap correu personal. |
| Cap clau secreta exposada | El web només conté l'URL i la clau anon (públiques). La `service_role` només existeix com a variable interna de les Edge Functions. El build verifica que no hi hagi cap JWT amb rol diferent d'`anon`. |
| localStorage no és font d'autoritat | Només desa la sessió d'Auth (signada pel servidor) i preferències d'accessibilitat. Rol, progrés i notes es consulten sempre al servidor. |
| L'alumnat no calcula ni escriu notes | Totes les escriptures passen per funcions del servidor que en validen l'usuari, la classe i l'operació. |
| `SECURITY DEFINER` segures | Totes fixen `search_path = ''` i fan servir noms qualificats. |
| Accés per classe | Comprovat a cada crida del servidor; tancament gairebé immediat (Realtime + sondeig). |
| Sense registre públic | `shouldCreateUser: false` i registre desactivat; els comptes es creen al servidor en importar. |

## Mesures antitrampes (no invasives)

Implementades: codi per correu (OTP), control d'accés per classe i horari, ordre aleatori de preguntes i opcions a cada intent, cap solució exposada, intents lliurats bloquejats, test final activat per la professora i d'un sol intent, resultats del final publicats quan ella decideix, correcció al servidor.

**No s'implementa cap mesura invasiva:** l'aplicació no fa servir càmera ni micròfon, no fa captures de pantalla, no controla els canvis de pestanya ni el focus de la finestra i no monitora el dispositiu.

## Amenaces considerades

| Amenaça | Mitigació |
|---|---|
| Un alumne crida l'API directament amb la clau anon | RLS a totes les taules: l'alumnat no pot llegir ni escriure cap taula (excepte veure l'estat d'accés de la seva classe). Les funcions validen sessió, alumne i classe. |
| Llegir les solucions des del navegador | No existeixen al navegador ni a l'API. |
| Deduir la solució d'una activitat pels identificadors | Identificadors ofuscats amb hash i ordre barrejat. |
| Repetir un test fins a treure bona nota | Es pot, però només compta el primer intent (decisió pedagògica: els altres intents serveixen per aprendre i desbloquejar). |
| Obrir dos tests alhora o fer dos lliuraments simultanis | Bloqueig consultiu, índex únic d'intent obert i `FOR UPDATE` en el lliurament. |
| Fer-se passar per administradora | El rol es comprova al servidor en cada funció d'administració i a la Edge Function. |
| Enviament massiu de codis | 1 codi per minut i 6 per hora per correu; límits d'Auth; respostes genèriques. |
| Injecció de fórmules a l'Excel | Tots els textos que comencen per `=`, `+`, `-`, `@` o caràcters de control es converteixen en text literal. |
| XSS | React escapa tots els textos; els continguts amb negreta es processen sense HTML. |
| Fuita de dades al build | `verificar-build.mjs` busca claus, correus del centre o personals (excepte el de contacte de la professora) i els textos privats. |

## Protecció de dades (RGPD)

- **Minimització:** nom, cognoms, correu de l'institut, classe, progrés, respostes i notes, notes del quadern, dates de primer accés i darrera activitat. L'aplicació no desa adreces IP, dates de naixement ni cap altra dada (els registres tècnics de Supabase conserven les IP uns dies per seguretat).
- **Ubicació:** projecte Supabase a la Unió Europea. GitHub Pages només serveix fitxers estàtics, sense dades de l'alumnat.
- **Sense tercers:** cap analítica, rastrejador, publicitat ni servei d'IA rep dades de l'alumnat. Les tipografies són dins del projecte (no es carreguen de Google Fonts). Les imatges es serveixen des del mateix web.
- **Proveïdor de correu:** el servei SMTP (per exemple, Brevo, a la UE) rep només l'adreça i el codi per enviar-lo. Els correus surten amb el remitent gemmacullere@insalpicat.cat.
- **Accés:** cada alumne només veu les seves dades; la professora, les de tot el grup.
- **Informació a les famílies:** pàgina «Tractament de dades» accessible des de la portada (`#/privacitat`).
- **Conservació:** fins al final del curs. Procediment de fi de curs: exportar les qualificacions, desar-les a l'espai del centre i executar `fi-de-curs.sql`, que esborra alumnat, progrés, intents i comptes d'accés.
- **Exportacions:** contenen dades personals; s'han de desar en espais del centre i no enviar-les per canals no segurs.

Recomanació: informar la direcció i, si escau, el delegat de protecció de dades del Departament d'Educació abans de posar l'aplicació en marxa.

## Cost i plans gratuïts

| Servei | Pla | Límits rellevants | Ús previst (3 classes, ~75 alumnes) | Cost |
|---|---|---|---|---|
| Supabase | Free | 500 MB de base de dades, 50.000 usuaris actius/mes, 5 GB de trànsit, 500.000 invocacions de funcions/mes. Pausa després de 7 dies d'inactivitat. | < 20 MB, ~75 usuaris, pocs milers d'invocacions | 0 € |
| GitHub Pages + Actions | Free (repositori públic) | 1 GB de web, 100 GB/mes de trànsit, 2.000 minuts d'Actions/mes | ~5 MB amb imatges | 0 € |
| SMTP (Brevo) | Free | 300 correus/dia | ~75-150 codis per sessió | 0 € |
| **Total** | | | | **0 €/mes** |

Serveis de pagament que **no** calen i **no** s'han activat:
- **Repositori privat amb GitHub Pages:** requeriria GitHub Pro (uns 4 $/mes). No cal, perquè el repositori públic no conté res sensible.
- **Supabase Pro** (uns 25 $/mes): evitaria la pausa per inactivitat i afegiria còpies de seguretat diàries. Opcional.
- **SMTP de pagament:** només caldria si se superessin els 300 correus diaris.
