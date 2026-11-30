// Tipus de les dades que retornen les funcions del servidor.
export type EstatMissio = "bloquejada" | "disponible" | "activitats_completades" | "superada";

export type MissioResum = {
  id: number; slug: string; title: string; subtitle: string; duration_min: number; pass_threshold: number;
  status: EstatMissio; resume_step: number; passed_at: string | null;
  activities_total: number; activities_done: number; attempts: number;
};

export type EstatAlumne = {
  student: { first_name: string; last_name1: string; last_name2: string; class_id: string };
  access: { open: boolean; final_exam_enabled: boolean };
  missions?: MissioResum[];
  open_attempt?: { id: string; quiz_type: "missio" | "final"; mission_id: number | null } | null;
  final?: { all_missions_passed: boolean; submitted: boolean; retry_authorized: boolean; pass_threshold: number };
  sources_seen?: number; sources_total?: number;
};

export type Font = {
  id: string; kind: string; title: string; date_text: string | null; author: string | null;
  institution: string | null; reference: string | null; url: string | null; license: string | null;
  license_note: string | null; image_path: string | null; context: string | null;
  transcription: string | null; translation: string | null;
};

export type Pas = { tipus: "narrativa" | "objectius" | "seccio" | "activitat" | "resum" | "test"; id?: string };

export type Seccio = {
  id: string; ord: number; kind: string; title: string;
  body: { paragrafs?: string[]; conceptes?: string[]; destacat?: string; fonts?: string[] };
};

export type Opcio = { id: string; text: string };
export type Grafic = { titol: string; unitat: string; nota?: string; series: { label: string; value: number }[] };
export type PayloadActivitat = {
  enunciat: string; pistes?: string[]; fonts?: string[];
  categories?: { id: string; label: string }[];
  elements?: Opcio[];
  esquerra?: Opcio[]; dreta?: Opcio[];
  preguntes?: { id: string; text: string; opcions: Opcio[] }[];
  text?: string; buits?: Record<string, Opcio[]>;
  grafic?: Grafic;
};
export type TipusActivitat = "ordenar" | "classificar" | "relacionar" | "tria" | "completar" | "grafic";
export type Activitat = {
  id: string; ord: number; type: TipusActivitat; title: string; required: boolean; payload: PayloadActivitat;
  status: "pendent" | "completada"; tries: number; last_response: Record<string, string> | null;
};
export type ResultatActivitat = {
  complete: boolean; correct: number; total: number; items: Record<string, boolean>;
  explanations: Record<string, string>; mission_activities_done: boolean; tries: number; preview?: boolean;
};

export type Missio = {
  id: number; slug: string; title: string; subtitle: string; duration_min: number; pass_threshold: number;
  status: EstatMissio | "previsualitzacio"; resume_step: number;
  content: { expedient: string; narrativa: string[]; objectius: string[]; resum: string[]; conclusio: string; passos: Pas[] };
  sections: Seccio[]; sources: Font[]; activities: Activitat[]; note: string | null;
};

export type Intent = {
  id: string; quiz_type: "missio" | "final"; mission_id: number | null; attempt_number: number;
  started_at: string; pass_threshold: number; total: number; first_attempt: boolean;
  questions: { position: number; question_version_id: number; stem: string; options: { id: number; text: string }[]; selected: number | null }[];
};

export type ResultatIntent = {
  id: string; quiz_type: "missio" | "final"; mission_id?: number | null; attempt_number?: number;
  status: string; pending_publication: boolean; submitted_at: string; total: number;
  score?: number; correct?: number; incorrect?: number; unanswered?: number; pass_threshold?: number;
  passed?: boolean; counts_for_grade?: boolean;
  wrong?: { position: number; stem: string; review_topic: string | null; selected_text: string | null }[];
};
