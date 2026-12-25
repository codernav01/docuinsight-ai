import type { BusinessInsight, DatasetProfile, DatasetRow, EvidenceReference } from "../types";
import { parseNumeric } from "./analytics";

function sourceEvidence(row: DatasetRow | undefined, index: number, field?: string): EvidenceReference[] {
  if (!row) return [];
  const page = Number(row.source_page ?? 1);
  return [{
    recordIndex: index + 1,
    sourceDocument: String(row.source_document ?? "Source document"),
    sourcePage: Number.isFinite(page) ? page : 1,
    ...(field ? { field } : {}),
    ...(field && row[field] !== undefined ? { value: String(row[field]) } : {}),
  }];
}

export function generateBusinessInsights(rows: DatasetRow[], profile: DatasetProfile): BusinessInsight[] {
  if (!rows.length) return [];
  const insights: BusinessInsight[] = [];
  const sources = new Set(rows.map((row) => String(row.source_document ?? "")).filter(Boolean));

  insights.push({
    id: "dataset-overview",
    title: "Extracted dataset overview",
    description: `${profile.rowCount.toLocaleString()} records and ${profile.columnCount} fields were generated from ${sources.size} source document(s). This is a processing summary, not a business-performance conclusion.`,
    metricLabel: "Extracted records",
    metricValue: profile.rowCount.toLocaleString(),
    severity: "info",
    evidence: sourceEvidence(rows[0], 0),
    limitation: "Record counts do not prove that all information in the original PDFs was captured.",
  });

  if (profile.missingCells > 0) {
    const worst = [...profile.columns].sort((a, b) => b.missingPct - a.missingPct)[0];
    insights.push({
      id: "missing-values",
      title: "Missing values need review",
      description: `${profile.missingCells} empty cells represent ${profile.missingPct.toFixed(1)}% of all dataset cells. The field with the highest missing share is ${worst.column} (${worst.missingPct.toFixed(1)}%).`,
      metricLabel: "Missing cells",
      metricValue: profile.missingCells.toLocaleString(),
      severity: profile.missingPct >= 20 ? "warning" : "info",
      evidence: sourceEvidence(rows[0], 0, worst.column),
      limitation: "Missing cells may reflect source omissions, layout extraction gaps, or OCR errors. Check the cited page before imputation.",
    });
  }

  if (profile.duplicateRows > 0) {
    insights.push({
      id: "duplicate-records",
      title: "Potential duplicate records found",
      description: `${profile.duplicateRows} row(s) share the same extracted values after source metadata is excluded.`,
      metricLabel: "Potential duplicates",
      metricValue: String(profile.duplicateRows),
      severity: "warning",
      evidence: sourceEvidence(rows[0], 0),
      limitation: "Repeated rows may be valid repeated transactions or repeated statements. Confirm business keys before removing them.",
    });
  }

  for (const column of profile.columns.filter((item) => item.type === "numeric")) {
    const points = rows.map((row, index) => ({ index, value: parseNumeric(row[column.column]) }))
      .filter((item): item is { index: number; value: number } => item.value !== null);
    if (points.length < 2) continue;
    const low = points.reduce((a, b) => a.value < b.value ? a : b);
    const high = points.reduce((a, b) => a.value > b.value ? a : b);
    insights.push({
      id: `range-${column.column}`,
      title: `Observed range: ${column.column}`,
      description: `Values range from ${low.value.toLocaleString()} to ${high.value.toLocaleString()}; the average is ${(column.mean ?? 0).toLocaleString(undefined, { maximumFractionDigits: 2 })}.`,
      metricLabel: "Minimum → maximum",
      metricValue: `${low.value.toLocaleString()} → ${high.value.toLocaleString()}`,
      severity: "info",
      evidence: [...sourceEvidence(rows[low.index], low.index, column.column), ...sourceEvidence(rows[high.index], high.index, column.column)],
      limitation: "This is descriptive only. Normalize units, currency, tax basis, date periods, and business context before comparing values.",
    });

    if (column.mean !== undefined && column.std !== undefined && Math.abs(column.mean) > 0.000001) {
      const cv = Math.abs(column.std / column.mean);
      if (cv >= 0.5) {
        insights.push({
          id: `variation-${column.column}`,
          title: `High relative dispersion: ${column.column}`,
          description: `The sample coefficient of variation is ${(cv * 100).toFixed(1)}%, indicating substantial spread relative to the average.`,
          metricLabel: "Coefficient of variation",
          metricValue: `${(cv * 100).toFixed(1)}%`,
          severity: "warning",
          evidence: sourceEvidence(rows[high.index], high.index, column.column),
          limitation: "Coefficient of variation is suitable only for ratio-scale data with a meaningful non-zero mean. It does not explain the reason for variation.",
        });
      }
    }
  }

  if (!profile.numericColumns) {
    insights.push({
      id: "no-numeric-columns",
      title: "No consistent numeric fields detected",
      description: "The extracted records do not yet contain a field with enough consistently numeric values for numeric summaries.",
      metricLabel: "Numeric fields",
      metricValue: "0",
      severity: "warning",
      evidence: sourceEvidence(rows[0], 0),
      limitation: "Review inferred columns, merged cells, units, and OCR output. You may need to correct the dataset before analytics.",
    });
  }

  return insights;
}
