import { supabase } from "./supabase.ts";
import { AppError } from "./errors.ts";

// Esdeveniment global: el servidor diu que l'accés de la classe està tancat.
export const ACCES_TANCAT_EVENT = "expedient1931:acces-tancat";

function codiDe(error: { message?: string; code?: string; status?: number }): string {
  const m = error.message ?? "";
  if (/^[A-Z_]+$/.test(m)) return m;
  if (/fetch|network|Failed to fetch|NetworkError/i.test(m)) return "XARXA";
  if (error.code === "PGRST301" || /JWT/i.test(m)) return "NO_AUTENTICAT";
  return "SERVIDOR";
}

export async function rpc<T = unknown>(fn: string, args?: Record<string, unknown>): Promise<T> {
  let res;
  try {
    res = await supabase.rpc(fn, args ?? {});
  } catch {
    throw new AppError("XARXA");
  }
  if (res.error) {
    const code = codiDe(res.error);
    if (code === "ACCES_TANCAT") window.dispatchEvent(new Event(ACCES_TANCAT_EVENT));
    throw new AppError(code);
  }
  return res.data as T;
}

// Crida a una Edge Function i converteix els errors en codis coneguts.
export async function funcio<T = Record<string, unknown>>(nom: string, body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke(nom, { body });
  if (error) {
    let code = "SERVIDOR";
    try {
      const ctx = (error as { context?: Response }).context;
      const j = ctx ? await ctx.json() : null;
      if (j?.code) code = j.code;
    } catch {
      if (/fetch|network/i.test(error.message)) code = "XARXA";
    }
    if (/Failed to send a request/i.test(error.message)) code = "XARXA";
    throw new AppError(code);
  }
  return data as T;
}
