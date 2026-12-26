import type { DatasetRow, StructuredDatasetRecord } from "../types";

export interface CleaningSummary {
  trimmedCells: number;
  blankCellsNormalized: number;
  rowsPreserved: number;
}

export interface CleanedDataset {
  dataset: StructuredDatasetRecord;
  summary: CleaningSummary;
}

/**
 * Apply conservative, reversible cleaning to a dataset snapshot.
 * Values are trimmed and common blank markers become null; rows, numeric
 * strings, source lineage, and original dataset remain unchanged.
 */
export function createCleanedDataset(source: StructuredDatasetRecord): CleanedDataset {
  let trimmedCells = 0;
  let blankCellsNormalized = 0;

  const rows: DatasetRow[] = source.rows.map((row) => {
    const cleaned: DatasetRow = {};
    for (const [key, value] of Object.entries(row)) {
      if (typeof value !== "string") {
        cleaned[key] = value;
        continue;
      }
      const trimmed = value.trim();
      if (trimmed !== value) trimmedCells += 1;
      if (!trimmed || /^(?:n\/a|na|null|none|--|—|-{1})$/i.test(trimmed)) {
        if (trimmed) blankCellsNormalized += 1;
        cleaned[key] = null;
      } else {
        cleaned[key] = trimmed;
      }
    }
    return cleaned;
  });

  const dataset: StructuredDatasetRecord = {
    ...source,
    id: crypto.randomUUID(),
    name: `${source.name} — cleaned`,
    rows,
    createdAt: new Date().toISOString(),
    notes: [
      ...source.notes,
      "Safe cleaning applied: surrounding whitespace trimmed and common blank markers normalized to null.",
      "Original dataset retained. No rows were deleted and numeric-looking values were not coerced.",
    ],
  };

  return {
    dataset,
    summary: { trimmedCells, blankCellsNormalized, rowsPreserved: rows.length },
  };
}
