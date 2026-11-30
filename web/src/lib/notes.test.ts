import { describe, expect, it } from "vitest";
import { calculaQualificacio, finalSobre10, fmt2 } from "./notes.ts";

describe("càlcul de la qualificació", () => {
  it("aplica 40 % missions + 60 % final", () => {
    const q = calculaQualificacio([8, 7, 9, 6, 7, 8], finalSobre10(24, 30));
    expect(q.mitjanaMissions).toBeCloseTo(7.5, 10);
    expect(q.finalSobre10).toBeCloseTo(8, 10);
    expect(q.nota).toBeCloseTo(7.5 * 0.4 + 8 * 0.6, 10);
    expect(q.completa).toBe(true);
  });
  it("conserva la precisió interna i arrodoneix només en mostrar", () => {
    const q = calculaQualificacio([7, 7, 7, 7, 7, 8], finalSobre10(23, 30));
    expect(q.nota).toBeCloseTo((43 / 6) * 0.4 + (230 / 30) * 0.6, 12);
    expect(fmt2(q.nota)).toBe("7,47");
  });
  it("una prova pendent no compta com a zero", () => {
    const q = calculaQualificacio([8, 7, null, 6, 7, 8], 9);
    expect(q.nota).toBeNull();
    expect(q.mitjanaMissions).toBeNull();
    expect(q.pendents).toBe(1);
    expect(calculaQualificacio([8, 8, 8, 8, 8, 8], null).nota).toBeNull();
  });
  it("no limita artificialment la nota", () => {
    expect(calculaQualificacio([10, 10, 10, 10, 10, 10], 10).nota).toBe(10);
    expect(calculaQualificacio([0, 0, 0, 0, 0, 0], 0).nota).toBe(0);
  });
  it("final sobre 10 a partir d'encerts", () => {
    expect(finalSobre10(30, 30)).toBe(10);
    expect(finalSobre10(null)).toBeNull();
    expect(finalSobre10(15)).toBe(5);
  });
});
