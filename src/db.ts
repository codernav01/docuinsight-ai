import Dexie, { type Table } from "dexie";
import type { DocumentRecord, StructuredDatasetRecord } from "./types";

class DocuInsightDatabase extends Dexie {
  documents!: Table<DocumentRecord, string>;
  datasets!: Table<StructuredDatasetRecord, string>;

  constructor() {
    super("docuinsight-ai");
    this.version(1).stores({
      documents: "id, name, status, extractedAt",
    });
    this.version(2).stores({
      documents: "id, name, status, extractedAt",
      datasets: "id, name, createdAt, industry",
    });
  }
}

export const db = new DocuInsightDatabase();
