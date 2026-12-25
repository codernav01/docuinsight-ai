import * as XLSX from "xlsx";
import type { BusinessInsight, DatasetRow, StructuredDatasetRecord } from "../types";

export function downloadText(text: string, filename: string, mimeType = "text/plain") {
  const blob = new Blob([text], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function exportRowsToExcel(rows: Record<string, unknown>[], filename = "docuinsight-dataset.xlsx") {
  const worksheet = XLSX.utils.json_to_sheet(rows);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Extracted Data");
  XLSX.writeFile(workbook, filename);
}

export function exportDataset(dataset: StructuredDatasetRecord) {
  const worksheet = XLSX.utils.json_to_sheet(dataset.rows);
  const meta = XLSX.utils.aoa_to_sheet([
    ["Dataset", dataset.name],
    ["Created", dataset.createdAt],
    ["Extraction mode", dataset.mode],
    ["Source documents", dataset.sourceDocumentNames.join("; ")],
    ["Notes", dataset.notes.join(" ")],
  ]);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, "Dataset");
  XLSX.utils.book_append_sheet(workbook, meta, "Read me");
  XLSX.writeFile(workbook, "docuinsight-dataset.xlsx");
}

export function exportDatasetCsv(dataset: StructuredDatasetRecord) {
  const escape = (value: unknown) => `"${String(value ?? "").replace(/"/g, '""')}"`;
  const csv = [
    dataset.columns.map(escape).join(","),
    ...dataset.rows.map((row: DatasetRow) => dataset.columns.map((column) => escape(row[column])).join(",")),
  ].join("\r\n");
  downloadText(csv, "docuinsight-dataset.csv", "text/csv;charset=utf-8");
}

export function exportInsights(insights: BusinessInsight[], datasetName: string) {
  const report = [
    "# DocuInsight AI — Insight Report",
    `Dataset: ${datasetName}`,
    `Generated: ${new Date().toLocaleString()}`,
    "",
    ...insights.flatMap((insight) => [
      `## ${insight.title}`,
      insight.description,
      `Metric: ${insight.metricLabel} — ${insight.metricValue}`,
      `Evidence: ${insight.evidence.map((item) => `${item.sourceDocument}, page ${item.sourcePage}, record ${item.recordIndex}${item.field ? `, ${item.field}=${item.value ?? ""}` : ""}`).join("; ") || "No direct source reference"}`,
      `Limitation: ${insight.limitation}`,
      "",
    ]),
    "Findings are generated from deterministic calculations on extracted records. Review the source PDFs before making decisions.",
  ].join("\n");
  downloadText(report, "docuinsight-insights-report.md", "text/markdown;charset=utf-8");
}
