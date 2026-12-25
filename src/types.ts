export type DocumentStatus = "queued" | "extracting" | "ready" | "error";

export interface DocumentRecord {
  id: string;
  name: string;
  size: number;
  pages: number;
  status: DocumentStatus;
  extractedAt?: string;
  text?: string;
  error?: string;
}

export interface ExtractedPage {
  documentId: string;
  pageNumber: number;
  text: string;
}

export interface DatasetRow {
  [key: string]: string | number | boolean | null;
}
