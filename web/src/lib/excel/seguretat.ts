// Protecció contra la injecció de fórmules (CSV/Excel injection): qualsevol text que
// comenci amb = + - @ o un caràcter de control es converteix en text literal.
const PERILLOS = /^[=+\-@\t\r\n＝＋－＠]/;
export function textSegur(v: unknown): string {
  if (v === null || v === undefined) return "";
  const s = String(v).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "");
  return PERILLOS.test(s) ? "'" + s : s;
}
