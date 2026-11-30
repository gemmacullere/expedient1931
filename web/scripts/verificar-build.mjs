#!/usr/bin/env node
// Comprova que el build publicable (dist/) no conté secrets, dades personals ni solucions.
// Falla (codi 1) si detecta qualsevol problema.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, dirname, extname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const dist = join(here, "..", "dist");
if (!existsSync(dist)) { console.error("No existeix dist/. Executa primer vite build."); process.exit(1); }

const fitxers = [];
const recorre = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); statSync(p).isDirectory() ? recorre(p) : fitxers.push(p); } };
recorre(dist);
const textuals = fitxers.filter((f) => [".js", ".html", ".css", ".json", ".map", ".txt", ".svg", ".webmanifest"].includes(extname(f)));
const problemes = [];

const PATRONS = [
  [/service_role/i, "referència a service_role"],
  [/SUPABASE_SERVICE_ROLE_KEY/, "nom de la clau de servei"],
  [/sb_secret_[A-Za-z0-9_-]{10,}/, "clau secreta de Supabase"],
  [/answer_keys|activity_solutions/, "taules privades de solucions"],
  [/-----BEGIN [A-Z ]*PRIVATE KEY-----/, "clau privada"],
  [/@insalpicat\.cat/i, "correus del centre (dades personals)", (t) => /@insalpicat\.cat/i.test(t)],
];

function decodeJwt(t) {
  try { return JSON.parse(Buffer.from(t.split(".")[1], "base64url").toString("utf8")); } catch { return null; }
}

// Correus permesos al web: el de contacte de la professora (públic per decisió del centre) i el
// de la fila d'exemple de la plantilla. Qualsevol altre correu del centre o personal fa fallar el build.
const PERMESOS = /nom\.cognom@insalpicat\.cat|gemmacullere@insalpicat\.cat/gi;
PATRONS.push([/@(gmail|googlemail|hotmail|outlook|yahoo|icloud)\.[a-z]{2,}/i, "correu personal"]);

// Textos privats (enunciats, explicacions i opcions correctes) si el material privat és accessible.
const privats = [];
const contingut = join(here, "..", "..", "backend-privat", "contingut");
if (existsSync(contingut)) {
  const { preguntesMissions } = await import(join(contingut, "preguntes-missions.mjs"));
  const { preguntesFinal } = await import(join(contingut, "preguntes-final.mjs"));
  for (const q of [...preguntesMissions, ...preguntesFinal]) privats.push(q.stem.slice(0, 60));
  for (let i = 1; i <= 6; i++) {
    const m = (await import(join(contingut, `missio${i}.mjs`))).default;
    for (const a of m.activities) for (const t of Object.values(a.explanations ?? {})) privats.push(String(t).slice(0, 60));
  }
}

for (const f of textuals) {
  const text = readFileSync(f, "utf8");
  for (const [re, desc, extra] of PATRONS) {
    const m = text.match(re);
    if (m && (!extra || extra(text.replace(PERMESOS, "")))) problemes.push(`${f}: ${desc}`);
  }
  for (const jwt of text.match(/eyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/g) ?? []) {
    const p = decodeJwt(jwt);
    if (p && p.role && p.role !== "anon") problemes.push(`${f}: JWT amb rol «${p.role}»`);
  }
  for (const s of privats) if (s.length > 25 && text.includes(s)) { problemes.push(`${f}: conté text privat de preguntes/solucions («${s.slice(0, 40)}…»)`); break; }
}
if (fitxers.some((f) => /\.(sql|mjs|env)$/.test(f) || /seed/i.test(f))) problemes.push("dist/ conté fitxers SQL, .env o de seed");

if (problemes.length) {
  console.error("VERIFICACIÓ DEL BUILD: ERRORS\n" + problemes.map((p) => " - " + p).join("\n"));
  process.exit(1);
}
console.log(`Verificació del build correcta: ${textuals.length} fitxers revisats${privats.length ? `, ${privats.length} textos privats comprovats` : ""}. Sense secrets, dades personals ni solucions.`);
