import { describe, expect, it } from "vitest";
import ExcelJS from "exceljs";
import { construeixLlibre, llibreABuffer, nomFitxer } from "./exportacio.ts";
import { dadesFicticies } from "./dades-ficticies.ts";

describe("exportació Excel", async () => {
  const buf = await llibreABuffer(construeixLlibre(dadesFicticies("B")));
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const q = wb.getWorksheet("Qualificacions")!;

  it("té els quatre fulls amb el nom correcte", () => {
    expect(wb.worksheets.map((w) => w.name)).toEqual(["Qualificacions", "Progrés", "Historial d'intents", "Evidències d'avaluació"]);
    expect(nomFitxer("B")).toBe("Qualificacions_4ESO_B.xlsx");
  });
  it("ordena per primer cognom, segon cognom i nom (col·lació catalana)", () => {
    const cognoms = [] as string[];
    q.eachRow((row, n) => { if (n > 1) cognoms.push(`${row.getCell(1).value} ${row.getCell(2).value} ${row.getCell(3).value}`); });
    expect(cognoms.slice(0, 5)).toEqual(["Alvarez Bosch Jan", "Àlvarez Puig Pau", "Coll Martí Arnau", "Coll Serra Martina", "Col·lell Sala Nil"]);
  });
  it("fa servir fórmules reals i valors numèrics", () => {
    const fila = 2;
    expect(typeof q.getCell(`F${fila}`).value).toBe("number");
    expect((q.getCell(`L${fila}`).value as ExcelJS.CellFormulaValue).formula).toContain("AVERAGE(F2:K2)");
    expect((q.getCell(`P${fila}`).value as ExcelJS.CellFormulaValue).formula).toBe('IF(AND(ISNUMBER(L2),ISNUMBER(O2)),L2*0.4+O2*0.6,"")');
    expect(q.views[0]).toMatchObject({ state: "frozen", ySplit: 1 });
    expect(q.autoFilter).toBeTruthy();
  });
  it("només compta el primer intent i deixa en blanc les proves pendents", () => {
    let trobat = false;
    q.eachRow((row, n) => {
      if (n === 1) return;
      const nota = (row.getCell(16).value as ExcelJS.CellFormulaValue).result;
      if (row.getCell(1).value === "Ribes") { expect(typeof nota).not.toBe("number"); trobat = true; }
    });
    expect(trobat).toBe(true);
  });
  it("neutralitza la injecció de fórmules en textos", () => {
    let valor = "";
    q.eachRow((row) => { if (row.getCell(1).value === "Prova") valor = String(row.getCell(3).value); });
    expect(valor.startsWith("'=")).toBe(true);
  });
  it("l'historial i les evidències contenen tots els intents", () => {
    expect(wb.getWorksheet("Historial d'intents")!.rowCount).toBeGreaterThan(30);
    expect(wb.getWorksheet("Evidències d'avaluació")!.rowCount).toBeGreaterThan(300);
  });
});
