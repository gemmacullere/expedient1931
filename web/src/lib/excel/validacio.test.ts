import { describe, expect, it } from "vitest";
import { mapaCapcaleres, normalitzaClasse, validaFiles } from "./validacio.ts";

describe("validació de la importació", () => {
  it("reconeix capçaleres amb o sense accents", () => {
    const r = mapaCapcaleres(["nom", "PRIMER COGNOM", "Segon cognom", "Correu electronic", "Classe"]);
    expect(r.falten).toEqual([]);
    expect(mapaCapcaleres(["Nom", "Cognom"]).falten).toContain("Correu electrònic");
  });
  it("normalitza la classe", () => {
    expect(normalitzaClasse("4t A")).toBe("A");
    expect(normalitzaClasse("b")).toBe("B");
    expect(normalitzaClasse("4t d'ESO C")).toBe("C");
  });
  it("detecta errors per fila", () => {
    const f = validaFiles([
      ["Anna", "Puig", "Soler", "anna.puig@insalpicat.cat", "A"],
      ["", "Vidal", "", "correu-dolent", "D"],
      ["Pau", "Roca", "", "ANNA.PUIG@insalpicat.cat", "B"],
      ["Exemple", "Esborra", "", "nom.cognom@insalpicat.cat", "A"],
      ["Jan", "Mas", "", { text: "jan.mas@insalpicat.cat" }, "c"],
    ], new Set(["jan.mas@insalpicat.cat"]));
    expect(f[0].errors).toEqual([]);
    expect(f[1].errors).toEqual(expect.arrayContaining(["Falta el nom", "Correu electrònic amb format incorrecte", "La classe ha de ser A, B o C"]));
    expect(f[2].errors.some((e) => e.startsWith("Correu repetit"))).toBe(true);
    expect(f[3].errors.length).toBe(1);
    expect(f[4].errors).toEqual([]);
    expect(f[4].email).toBe("jan.mas@insalpicat.cat");
    expect(f[4].avisos.some((a) => a.startsWith("Ja existeix"))).toBe(true);
    expect(f[0].fila).toBe(2);
  });
});
