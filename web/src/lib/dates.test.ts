import { describe, expect, it } from "vitest";
import { madridAISO } from "./dates.ts";

describe("hores de Madrid", () => {
  it("hivern (UTC+1)", () => { expect(madridAISO("2026-12-01T10:30")).toBe("2026-12-01T09:30:00.000Z"); });
  it("estiu (UTC+2)", () => { expect(madridAISO("2027-05-10T08:00")).toBe("2027-05-10T06:00:00.000Z"); });
});
