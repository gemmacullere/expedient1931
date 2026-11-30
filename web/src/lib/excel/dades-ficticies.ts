// Dades FICTÍCIES per a proves i per a l'exemple d'exportació. No corresponen a cap alumne real.
import type { DadesExport } from "./exportacio.ts";

const noms: [string, string, string][] = [
  ["Laia", "Vidal", "Roca"], ["Pau", "Àlvarez", "Puig"], ["Martina", "Coll", "Serra"], ["Jan", "Alvarez", "Bosch"],
  ["Èlia", "Ollé", "Martí"], ["Nil", "Col·lell", "Sala"], ["Aina", "Ribes", ""], ["Arnau", "Coll", "Martí"],
  ["=HYPERLINK(\"x\")", "Prova", "Injecció"], ["Júlia", "Fernández", "Soler"],
];
const r = (i: number, k: number) => ((i * 37 + k * 11) % 7);

export function dadesFicticies(classe = "A"): DadesExport {
  const t0 = Date.parse("2026-12-01T08:15:00Z");
  const students: DadesExport["students"] = []; const attempts: DadesExport["attempts"] = []; const answers: DadesExport["answers"] = [];
  noms.forEach(([n, c1, c2], i) => {
    const id = `00000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`;
    const superades = i < 6 ? 6 : i === 6 ? 3 : i === 7 ? 0 : 2;
    students.push({ id, first_name: n, last_name1: c1, last_name2: c2, email: `alumne${i + 1}@exemple.invalid`, class_id: classe, active: i !== 9,
      first_access_at: superades || i === 7 ? new Date(t0 + i * 60000).toISOString() : null,
      last_activity_at: new Date(t0 + 86400000 * 5 + i * 60000).toISOString(),
      activities_done: Math.min(32, superades * 5 + 1),
      missions: [1, 2, 3, 4, 5, 6].map((m) => ({ mission_id: m, status: m <= superades ? "superada" : m === superades + 1 ? "disponible" : "bloquejada", passed_at: null })) });
    for (let m = 1; m <= superades; m++) {
      const fallaPrimer = r(i, m) === 0;
      const notes = fallaPrimer ? [5, 8] : [7 + (r(i, m) % 4)];
      notes.forEach((nota, k) => {
        const aid = `a${i}-${m}-${k}`;
        attempts.push({ id: aid, student_id: id, quiz_type: "missio", mission_id: m, number: k + 1, status: nota >= 7 ? "superat" : "no_superat",
          started_at: new Date(t0 + 86400000 * m + i * 1000).toISOString(), submitted_at: new Date(t0 + 86400000 * m + i * 1000 + 600000).toISOString(),
          correct: nota, unanswered: 0, total: 10, score: nota, pass_threshold: 7, counts_for_grade: k === 0 });
        for (let p = 1; p <= 10; p++) answers.push({ attempt_id: aid, position: p, question_id: `M${m}-${String(p).padStart(2, "0")}`, version: 1,
          stem: `Pregunta d'exemple ${p} de la missió ${m}`, selected: p <= nota ? "A) Resposta correcta d'exemple" : "B) Resposta incorrecta d'exemple",
          correct: "A) Resposta correcta d'exemple", is_correct: p <= nota, answered_at: new Date(t0 + 86400000 * m + p * 30000).toISOString() });
      });
    }
    if (superades === 6 && i !== 5) {
      const enc = 18 + ((i * 5) % 12);
      attempts.push({ id: `f${i}`, student_id: id, quiz_type: "final", mission_id: null, number: 1, status: enc >= 21 ? "superat" : "no_superat",
        started_at: new Date(t0 + 86400000 * 8).toISOString(), submitted_at: new Date(t0 + 86400000 * 8 + 2400000).toISOString(),
        correct: enc, unanswered: 1, total: 30, score: (enc / 30) * 10, pass_threshold: 7, counts_for_grade: true });
    }
  });
  return { generated_at: new Date(t0 + 86400000 * 10).toISOString(), class_id: classe, final_threshold: 7, activities_total: 32, students, attempts, answers };
}
