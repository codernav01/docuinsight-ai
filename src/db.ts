import Dexie, { type Table } from "dexie";
import type { DocumentRecord } from "./types";

class DocuInsightDatabase extends Dexie {
  documents!: Table<DocumentRecord, string>;

  constructor() {
    super("docuinsight-ai");
    this.version(1).stores({
      documents: "id, name, status, extractedAt",
    });
  }
}

export const db = new DocuInsightDatabase();
