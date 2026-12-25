import type { DatasetMode, DatasetRow, DocumentRecord, ExtractedPage, StructuredDatasetRecord } from "../types";

function normalizeHeader(value: string, index: number): string {
  const result = value.trim().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "");
  return result || `column_${index + 1}`;
}

function numericLike(value: string): boolean {
  const normalized = value.replace(/[₹$€£,%\s]/g, "").replace(/,/g, "");
  return normalized.length > 0 && Number.isFinite(Number(normalized));
}

function pagesFor(document: DocumentRecord): ExtractedPage[] {
  if (document.pageRecords?.length) return document.pageRecords;
  return (document.text ?? "").split("\f").map((text, index) => ({
    documentId: document.id,
    pageNumber: index + 1,
    text,
    lines: text.split(/\r?\n/).filter(Boolean).map((line) => ({
      text: line.trim(),
      cells: line.split(/\t|\s*\|\s*|;|\s{3,}/).map((cell) => cell.trim()).filter(Boolean),
      y: 0,
    })),
    extractionMethod: "pdf-text" as const,
  }));
}

function textRows(documents: DocumentRecord[]) {
  const rows: DatasetRow[] = [];
  for (const document of documents) {
    for (const page of pagesFor(document)) {
      for (const line of page.lines.length ? page.lines : page.text.split(/\r?\n/).map((text) => ({ text, cells: [], y: 0 }))) {
        const content = line.text.trim();
        if (content.length < 8) continue;
        rows.push({
          source_document: document.name,
          source_page: page.pageNumber,
          extraction_method: page.extractionMethod,
          content,
        });
      }
    }
  }
  return { columns: ["source_document", "source_page", "extraction_method", "content"], rows };
}

function tableRows(documents: DocumentRecord[]) {
  const rows: DatasetRow[] = [];
  const allColumns = new Set<string>(["source_document", "source_page", "extraction_method"]);
  let foundTables = 0;

  for (const document of documents) {
    for (const page of pagesFor(document)) {
      const candidates = page.lines.map((line) => line.cells.map((cell) => cell.trim()).filter(Boolean))
        .filter((cells) => cells.length >= 2 && cells.length <= 16);
      if (candidates.length < 2) continue;

      const widths = new Map<number, number>();
      candidates.forEach((cells) => widths.set(cells.length, (widths.get(cells.length) ?? 0) + 1));
      const width = [...widths.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0;
      const consistent = candidates.filter((cells) => cells.length === width);
      if (width < 2 || consistent.length < 2) continue;

      foundTables += 1;
      const candidateHeader = consistent[0];
      const hasHeader = candidateHeader.every((cell) => !numericLike(cell) && cell.length < 60);
      const headers = (hasHeader ? candidateHeader : candidateHeader.map((_, i) => `field_${i + 1}`))
        .map(normalizeHeader);
      const data = hasHeader ? consistent.slice(1) : consistent;
      const usedHeaders = new Set<string>();
      const stableHeaders = headers.map((header, index) => {
        let key = ["source_document", "source_page", "extraction_method"].includes(header)
          ? `${header}_field_${index + 1}`
          : header;
        if (usedHeaders.has(key)) key = `${key}_${index + 1}`;
        usedHeaders.add(key);
        allColumns.add(key);
        return key;
      });

      for (const cells of data) {
        const row: DatasetRow = {
          source_document: document.name,
          source_page: page.pageNumber,
          extraction_method: page.extractionMethod,
        };
        stableHeaders.forEach((header, i) => {
          row[header] = cells[i] ?? null;
        });
        rows.push(row);
      }
    }
  }

  if (!foundTables || !rows.length) return textRows(documents);
  return { columns: [...allColumns], rows };
}

export function createStructuredDataset(documents: DocumentRecord[], mode: DatasetMode = "tables"): StructuredDatasetRecord {
  const usable = documents.filter((document) => document.status === "ready");
  if (!usable.length) throw new Error("Upload and extract at least one PDF before creating a dataset.");
  const result = mode === "text" ? textRows(usable) : tableRows(usable);
  const resolvedMode: DatasetMode = mode === "tables" && result.columns.includes("content") ? "text" : mode;

  return {
    id: crypto.randomUUID(),
    name: `PDF dataset — ${new Date().toLocaleDateString()}`,
    industry: "General",
    mode: resolvedMode,
    sourceDocumentIds: usable.map((document) => document.id),
    sourceDocumentNames: usable.map((document) => document.name),
    columns: result.columns,
    rows: result.rows,
    createdAt: new Date().toISOString(),
    notes: [
      resolvedMode === "text"
        ? "No consistent multi-column table pattern was found. Extracted text lines are kept as records for review."
        : "Table rows were inferred from PDF layout and must be checked against source pages.",
      "Source document and page references are retained on every extracted record.",
    ],
  };
}
