import { describe, expect, it } from "vitest";
import { parseNumeric, profileRows } from "./analytics";
import type { DatasetRow } from "../types";

describe("parseNumeric", () => {
  it("parses common currency and grouped number strings", () => {
    expect(parseNumeric("₹ 1,25,000.50")).toBe(125000.5);
    expect(parseNumeric("$1,200")).toBe(1200);
  });

  it("handles accounting-style negatives and missing markers", () => {
    expect(parseNumeric("(1,200)")).toBe(-1200);
    for (const marker of ["N/A", "NA", "null", "None", "--", "—", "-", ""]) {
      expect(parseNumeric(marker)).toBeNull();
    }
  });
});

describe("profileRows", () => {
  it("reports row/column counts, missing cells, duplicates, and numeric summaries", () => {
    const rows: DatasetRow[] = [
      { supplier: "ABC Ltd", quantity: "100", amount: "₹1,000" },
      { supplier: "XYZ Ltd", quantity: "200", amount: "₹2,000" },
      { supplier: "XYZ Ltd", quantity: "200", amount: "₹2,000" },
      { supplier: "LMN Ltd", quantity: "N/A", amount: "₹3,000" },
    ];

    const result = profileRows(rows);
    expect(result.rowCount).toBe(4);
    expect(result.columnCount).toBe(3);
    expect(result.duplicateRows).toBe(1);
    expect(result.missingCells).toBe(1);
    expect(result.numericColumns).toBe(2);
    expect(result.columns.find((item) => item.column === "quantity")?.mean).toBeCloseTo(166.6667, 3);
  });

  it("returns a safe empty profile for an empty dataset", () => {
    const result = profileRows([]);
    expect(result.rowCount).toBe(0);
    expect(result.columnCount).toBe(0);
    expect(result.missingPct).toBe(0);
    expect(result.duplicateRows).toBe(0);
  });
});

describe("missing-value markers", () => {
  it("counts common textual missing markers as empty cells", () => {
    const result = profileRows([
      { value: "N/A" },
      { value: "null" },
      { value: "None" },
      { value: "--" },
      { value: "—" },
    ]);

    expect(result.missingCells).toBe(5);
    expect(result.columns[0]?.nonEmpty).toBe(0);
    expect(result.columns[0]?.missingPct).toBe(100);
  });
});
