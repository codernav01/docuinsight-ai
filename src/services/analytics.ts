import type { DatasetProfile, DatasetRow } from "../types";

export function parseNumeric(value: unknown): number | null {
  if (value === null || value === undefined || value === "") return null;
  if (typeof value === "number") return Number.isFinite(value) ? value : null;
  let normalized = String(value).trim();
  if (/^(?:|n\/?a|null|none|--|—|-)$/i.test(normalized)) return null;
  const negative = /^\(.*\)$/.test(normalized);
  normalized = normalized.replace(/[₹$€£,%\s]/g, "").replace(/,/g, "").replace(/[()]/g, "");
  const number = Number(normalized);
  return Number.isFinite(number) ? (negative ? -number : number) : null;
}

function missing(value: unknown) {
  if (value === null || value === undefined) return true;
  return /^(?:|n\/?a|null|none|--|—|-)$/i.test(String(value).trim());
}

function median(values: number[]) {
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

export function profileRows(rows: DatasetRow[]): DatasetProfile {
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const columnProfiles = columns.map((column) => {
    const values = rows.map((row) => row[column]);
    const present = values.filter((value) => !missing(value));
    const numeric = present.map(parseNumeric).filter((value): value is number => value !== null);
    const metadataColumn = ["source_document", "source_page", "extraction_method"].includes(column);
    const isNumeric = !metadataColumn && present.length >= 2 && numeric.length / present.length >= 0.8;
    const mean = numeric.length ? numeric.reduce((sum, value) => sum + value, 0) / numeric.length : undefined;
    const std = numeric.length > 1 && mean !== undefined
      ? Math.sqrt(numeric.reduce((sum, value) => sum + (value - mean) ** 2, 0) / (numeric.length - 1))
      : undefined;

    return {
      column,
      type: isNumeric ? "numeric" as const : present.length ? "text" as const : "mixed" as const,
      nonEmpty: present.length,
      missing: values.length - present.length,
      missingPct: values.length ? ((values.length - present.length) / values.length) * 100 : 0,
      unique: new Set(present.map(String)).size,
      ...(isNumeric ? {
        mean,
        median: median(numeric),
        std,
        min: Math.min(...numeric),
        max: Math.max(...numeric),
      } : {}),
    };
  });

  const comparableColumns = columns.filter((column) => !["source_document", "source_page", "extraction_method"].includes(column));
  const seen = new Set<string>();
  let duplicateRows = 0;
  rows.forEach((row) => {
    const signature = JSON.stringify(comparableColumns.map((column) => row[column] ?? null));
    if (seen.has(signature)) duplicateRows += 1;
    seen.add(signature);
  });

  const missingCells = columnProfiles.reduce((sum, item) => sum + item.missing, 0);
  const totalCells = rows.length * columns.length;
  return {
    rowCount: rows.length,
    columnCount: columns.length,
    duplicateRows,
    missingCells,
    missingPct: totalCells ? (missingCells / totalCells) * 100 : 0,
    numericColumns: columnProfiles.filter((item) => item.type === "numeric").length,
    columns: columnProfiles,
  };
}
