import { describe, expect, it } from "vitest";
import { textSegur } from "./seguretat.ts";

describe("protecció contra injecció de fórmules", () => {
  it.each(["=1+1", "+SUM(A1)", "-2+3", "@cmd", "\t=x", "\r=x", "＝HYPERLINK()"])("neutralitza %s", (v) => {
    expect(textSegur(v).startsWith("'")).toBe(true);
  });
  it("no toca textos normals", () => {
    expect(textSegur("Maria Puig")).toBe("Maria Puig");
    expect(textSegur("d'Urgell")).toBe("d'Urgell");
    expect(textSegur(null)).toBe("");
  });
  it("elimina caràcters de control", () => {
    expect(textSegur("A\u0001B")).toBe("AB");
  });
});
