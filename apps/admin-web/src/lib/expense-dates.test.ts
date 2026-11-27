import { describe, expect, it } from "vitest";
import { addDays, addMonths, daysBetween, dueText, nextPeriod } from "./expense-dates";

describe("expense dates", () => {
  it("adds days and months, clamping to the end of the month", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2026-11-15", 3)).toBe("2027-02-15");
    expect(daysBetween("2026-11-01", "2026-11-30")).toBe(29);
  });

  it("computes the next period for monthly and fixed-length expenses", () => {
    expect(nextPeriod("2026-11-01", "2026-11-30", 1)).toEqual({ from: "2026-12-01", to: "2026-12-31" });
    expect(nextPeriod("2026-11-01", "2026-11-10", null)).toEqual({ from: "2026-11-11", to: "2026-11-20" });
  });

  it("describes how close a due date is", () => {
    expect(dueText(-3)).toBe("Venció hace 3 días");
    expect(dueText(-1)).toBe("Venció ayer");
    expect(dueText(0)).toBe("Vence hoy");
    expect(dueText(1, "Pagar")).toBe("Pagar mañana");
    expect(dueText(5)).toBe("Vence en 5 días");
  });
});
