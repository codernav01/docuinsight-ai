export interface ColumnProfile {
  column: string;
  type: "numeric" | "text" | "mixed";
  nonEmpty: number;
  missing: number;
  unique: number;
  mean?: number;
  median?: number;
  min?: number;
  max?: number;
}

export interface DatasetProfile {
  rowCount: number;
  columnCount: number;
  duplicateRows: number;
  columns: ColumnProfile[];
}

function numericValues(values: unknown[]): number[] {
  return values
    .filter((value) => value !== null && value !== undefined && String(value).trim() !== "")
    .map((value) => typeof value === "number" ? value : Number(String(value).replace(/[,₹$%]/g, "")))
    .filter(Number.isFinite);
}

export function profileRows(rows: Record<string, unknown>[]): DatasetProfile {
  const columns = [...new Set(rows.flatMap((row) => Object.keys(row)))];
  const profiles = columns.map((column): ColumnProfile => {
    const values = rows.map((row) => row[column]);
    const present = values.filter((value) => value !== null && value !== undefined && String(value).trim() !== "");
    const nums = numericValues(present);
    const isNumeric = present.length > 0 && nums.length / present.length >= 0.8;
    const sorted = [...nums].sort((a, b) => a - b);
    const sum = nums.reduce((total, value) => total + value, 0);
    const middle = Math.floor(sorted.length / 2);
    const median = sorted.length === 0 ? undefined :
      sorted.length % 2 ? sorted[middle] : (sorted[middle - 1] + sorted[middle]) / 2;

    return {
      column,
      type: isNumeric ? "numeric" : (present.length === 0 ? "mixed" : "text"),
      nonEmpty: present.length,
      missing: values.length - present.length,
      unique: new Set(present.map(String)).size,
      ...(isNumeric && sorted.length ? {
        mean: sum / nums.length,
        median,
        min: sorted[0],
        max: sorted[sorted.length - 1],
      } : {}),
    };
  });

  const signatures = new Set<string>();
  let duplicateRows = 0;
  for (const row of rows) {
    const signature = JSON.stringify(row, Object.keys(row).sort());
    if (signatures.has(signature)) duplicateRows += 1;
    signatures.add(signature);
  }

  return {
    rowCount: rows.length,
    columnCount: columns.length,
    duplicateRows,
    columns: profiles,
  };
}
