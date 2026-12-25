export type DocumentStatus = "queued" | "extracting" | "ready" | "error";
export type DatasetMode = "tables" | "text";
export type DatasetCell = string | number | boolean | null;

export interface ExtractedLine {
  text: string;
  cells: string[];
  y: number;
}

export interface ExtractedPage {
  documentId: string;
  pageNumber: number;
  text: string;
  lines: ExtractedLine[];
  extractionMethod: "pdf-text" | "ocr";
  confidence?: number;
}

export interface DocumentRecord {
  id: string;
  name: string;
  size: number;
  pages: number;
  status: DocumentStatus;
  extractedAt?: string;
  text?: string;
  pageRecords?: ExtractedPage[];
  pdfBlob?: Blob;
  scannedPageNumbers?: number[];
  error?: string;
}

export interface DatasetRow {
  [key: string]: DatasetCell;
}

export interface StructuredDatasetRecord {
  id: string;
  name: string;
  industry: string;
  mode: DatasetMode;
  sourceDocumentIds: string[];
  sourceDocumentNames: string[];
  columns: string[];
  rows: DatasetRow[];
  createdAt: string;
  notes: string[];
}

export interface ColumnProfile {
  column: string;
  type: "numeric" | "text" | "mixed";
  nonEmpty: number;
  missing: number;
  missingPct: number;
  unique: number;
  mean?: number;
  median?: number;
  std?: number;
  min?: number;
  max?: number;
}

export interface DatasetProfile {
  rowCount: number;
  columnCount: number;
  duplicateRows: number;
  missingCells: number;
  missingPct: number;
  numericColumns: number;
  columns: ColumnProfile[];
}

export interface EvidenceReference {
  recordIndex: number;
  sourceDocument: string;
  sourcePage: number;
  field?: string;
  value?: string;
}

export interface BusinessInsight {
  id: string;
  title: string;
  description: string;
  metricLabel: string;
  metricValue: string;
  severity: "info" | "warning" | "positive";
  evidence: EvidenceReference[];
  limitation: string;
}

export interface PandasAnalyticsResult {
  rowCount: number;
  columnCount: number;
  duplicateRows: number;
  missing: Record<string, number>;
  numericSummary: Record<string, {
    count: number;
    mean: number | null;
    median: number | null;
    std: number | null;
    min: number | null;
    max: number | null;
  }>;
  correlations: Record<string, Record<string, number | null>>;
}
