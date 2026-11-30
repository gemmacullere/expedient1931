// Totes les hores es mostren i s'introdueixen en hora de Madrid (Europe/Madrid).
export const ZONA = "Europe/Madrid";

export const dataHora = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat("ca-ES", { timeZone: ZONA, dateStyle: "short", timeStyle: "short" }).format(new Date(iso)) : "—";

function desfasament(instant: Date): number {
  // Minuts que Madrid va per davant d'UTC en aquell instant.
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: ZONA, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(instant);
  const g = (t: string) => Number(parts.find((p) => p.type === t)!.value);
  const comLocal = Date.UTC(g("year"), g("month") - 1, g("day"), g("hour"), g("minute"), g("second"));
  return Math.round((comLocal - instant.getTime()) / 60000);
}

/** Converteix "2026-12-01T10:30" (hora de Madrid) en un instant ISO UTC. */
export function madridAISO(local: string): string {
  const [d, t] = local.split("T");
  const [y, m, dd] = d.split("-").map(Number);
  const [hh, mi] = (t ?? "00:00").split(":").map(Number);
  const aprox = Date.UTC(y, m - 1, dd, hh, mi);
  let off = desfasament(new Date(aprox));
  off = desfasament(new Date(aprox - off * 60000));
  return new Date(aprox - off * 60000).toISOString();
}

/** Converteix un instant a l'hora de rellotge de Madrid, com a Date "local" per a Excel. */
export function aRellotgeMadrid(iso: string | null | undefined): Date | null {
  if (!iso) return null;
  const d = new Date(iso);
  return new Date(d.getTime() + desfasament(d) * 60000);
}
