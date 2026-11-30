import { describe, expect, it } from "vitest";
import { ordenaAlumnes } from "./ordenacio.ts";

describe("ordenació alfabètica catalana", () => {
  it("ordena per primer cognom, segon cognom i nom amb accents i ela geminada", () => {
    const l = ordenaAlumnes([
      { first_name: "Pau", last_name1: "Àlvarez", last_name2: "Vidal" },
      { first_name: "Anna", last_name1: "Coll", last_name2: "Martí" },
      { first_name: "Jordi", last_name1: "Alvarez", last_name2: "Bosch" },
      { first_name: "Èlia", last_name1: "Çanals", last_name2: "" },
      { first_name: "Marc", last_name1: "Coll", last_name2: "Martí" },
      { first_name: "Laia", last_name1: "Col·lell", last_name2: "Puig" },
      { first_name: "Núria", last_name1: "Ollé", last_name2: "Serra" },
      { first_name: "Oriol", last_name1: "Olle", last_name2: "Abad" },
    ]);
    expect(l.map((x) => `${x.last_name1} ${x.last_name2}, ${x.first_name}`)).toEqual([
      "Alvarez Bosch, Jordi", "Àlvarez Vidal, Pau", "Çanals , Èlia", "Coll Martí, Anna", "Coll Martí, Marc",
      "Col·lell Puig, Laia", "Olle Abad, Oriol", "Ollé Serra, Núria",
    ]);
  });
});
