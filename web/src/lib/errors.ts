// Missatges en català per als codis d'error que retornen les funcions del servidor.
export const MISSATGES: Record<string, string> = {
  ACCES_TANCAT: "La sessió d'investigació ha finalitzat. El teu progrés s'ha desat. Podràs continuar quan la professora torni a habilitar l'accés.",
  NO_ALUMNE: "Aquest compte no està vinculat a cap alumne. Parla amb la professora.",
  ALUMNE_DESACTIVAT: "El teu compte està desactivat. Parla amb la professora.",
  NO_AUTENTICAT: "Cal tornar a iniciar la sessió.",
  TEST_EN_CURS: "Tens un test en curs. Acaba'l abans de continuar.",
  MISSIO_BLOQUEJADA: "Aquesta missió encara està bloquejada. Supera la missió anterior per obrir-la.",
  ACTIVITATS_PENDENTS: "Abans del test has de completar totes les activitats obligatòries de la missió.",
  MISSIO_JA_SUPERADA: "Ja has superat aquesta missió. Pots repassar-ne els continguts sempre que vulguis.",
  FINAL_NO_ACTIVAT: "El test final encara no està activat per a la teva classe.",
  MISSIONS_PENDENTS: "Per fer el test final cal haver superat les sis missions.",
  FINAL_JA_LLIURAT: "Ja has lliurat el test final. Només es pot repetir amb autorització excepcional de la professora.",
  INTENT_LLIURAT: "Aquest intent ja s'ha lliurat i no es pot modificar.",
  NO_TROBAT: "No s'ha trobat el que buscaves.",
  RESPOSTA_INVALIDA: "La resposta no és vàlida.",
  NO_ADMIN: "Aquest compte no té permisos d'administració.",
  CAL_MOTIU: "Cal escriure un motiu (mínim 5 caràcters).",
  SENSE_PREGUNTES: "Aquest test no té preguntes actives.",
  TEXT_MASSA_LLARG: "El text és massa llarg.",
  CLASSE_INVALIDA: "La classe ha de ser A, B o C.",
  INTERVAL_INVALID: "L'hora de tancament ha de ser posterior a la d'obertura.",
  VALOR_INVALID: "El valor ha d'estar entre 0 i 10.",
  ENUNCIAT_BUIT: "L'enunciat és massa curt.",
  OPCIO_BUIDA: "Les quatre opcions han de tenir text.",
  SENSE_FINAL_LLIURAT: "Aquest alumne no ha lliurat cap test final.",
  JA_AUTORITZAT: "Ja hi ha una autorització pendent per a aquest alumne.",
  MODE_INVALID: "Mode no vàlid.",
  // Edge Functions
  NO_AUTORITZAT: "Aquest correu no té accés ara mateix. Comprova que l'has escrit bé i que la teva classe té l'accés obert.",
  ESPERA: "Ja t'hem enviat un codi fa menys d'un minut. Espera una mica abans de demanar-ne un altre.",
  LIMIT: "Has demanat massa codis. Espera una estona i torna-ho a provar.",
  FORMAT: "El correu electrònic no té un format correcte.",
  ENVIAMENT: "No s'ha pogut enviar el codi. Torna-ho a provar d'aquí a uns minuts.",
  CORREU_EN_US: "Aquest correu ja està en ús per un altre compte.",
  CONFIRMACIO: "La confirmació no coincideix.",
  XARXA: "No hi ha connexió amb el servidor. Comprova la connexió a internet i torna-ho a provar.",
  SERVIDOR: "Hi ha hagut un error al servidor. Torna-ho a provar.",
};

export class AppError extends Error {
  code: string;
  constructor(code: string, missatge?: string) {
    super(missatge ?? MISSATGES[code] ?? MISSATGES.SERVIDOR);
    this.code = code;
  }
}

export const missatge = (e: unknown) =>
  e instanceof AppError ? e.message : e instanceof Error && MISSATGES[e.message] ? MISSATGES[e.message] : MISSATGES.SERVIDOR;
