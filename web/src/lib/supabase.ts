import { createClient } from "@supabase/supabase-js";

// Només valors públics: l'URL del projecte i la clau anon. La seguretat la garanteixen
// RLS i les funcions del servidor, no el secret d'aquesta clau.
const url = (import.meta.env.VITE_SUPABASE_URL as string | undefined)?.trim().replace(/\/+$/, "");
const anon = (import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined)?.trim();
const urlValida = Boolean(url && /^https?:\/\/[^\s/]+$/.test(url));
// Si la variable està mal escrita (sense https://, amb /rest/v1…), no es trenca el web:
// es mostra l'avís de configuració a la pantalla d'entrada.
export const configurat = Boolean(urlValida && anon);

export const supabase = createClient(urlValida ? url! : "http://localhost:54321", anon || "public-anon-key", {
  auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "expedient1931-auth" },
});
