import { describe, expect, it } from "vitest";
import { createCleanedDataset } from "./cleaning";
import type { StructuredDatasetRecord } from "../types";

const source: StructuredDatasetRecord = {
  id: "source-1",
  name: "Procurement source",
  industry: "Procurement",
  mode: "tables",
  sourceDocumentIds: ["doc-1"],
  sourceDocumentNames: ["source.pdf"],
  columns: ["supplier", "amount", "note"],
  rows: [
    { supplier: "  North Ltd  ", amount: "1,250", note: "N/A" },
    { supplier: "South Ltd", amount: "  ", note: null },
  ],
  createdAt: "2026-01-01T00:00:00.000Z",
  notes: ["Imported from source PDF."],
};

describe("createCleanedDataset", () => {
  it("trims text and normalizes common blank markers without changing the source", () => {
    const { dataset, summary } = createCleanedDataset(source);
    expect(dataset.id).not.toBe(source.id);
    expect(dataset.rows[0]).toEqual({ supplier: "North Ltd", amount: "1,250", note: null });
    expect(dataset.rows[1]).toEqual({ supplier: "South Ltd", amount: null, note: null });
    expect(summary).toEqual({ trimmedCells: 3, blankCellsNormalized: 1, rowsPreserved: 2 });
    expect(source.rows[0].supplier).toBe("  North Ltd  ");
    expect(dataset.sourceDocumentNames).toEqual(source.sourceDocumentNames);
  });

  it("retains row count and records cleaning limitations in notes", () => {
    const { dataset } = createCleanedDataset(source);
    expect(dataset.rows).toHaveLength(source.rows.length);
    expect(dataset.notes.join(" ")).toContain("numeric-looking values were not coerced");
  });
});
