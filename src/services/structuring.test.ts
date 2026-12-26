import { describe, expect, it } from "vitest";
import { createStructuredDataset } from "./structuring";
import type { DocumentRecord } from "../types";

const sourceDocument: DocumentRecord = {
  id: "doc-001",
  name: "supplier-quotations.pdf",
  size: 2048,
  pages: 1,
  status: "ready",
  pageRecords: [{
    documentId: "doc-001",
    pageNumber: 7,
    text: "Supplier | Quantity | Price",
    extractionMethod: "pdf-text",
    lines: [
      { text: "Supplier | Quantity | Price", cells: ["Supplier", "Quantity", "Price"], y: 700 },
      { text: "ABC Ltd | 500 | 250", cells: ["ABC Ltd", "500", "250"], y: 670 },
      { text: "XYZ Ltd | 300 | 400", cells: ["XYZ Ltd", "300", "400"], y: 640 },
    ],
  }],
};

describe("createStructuredDataset", () => {
  it("creates candidate table rows and preserves source page lineage", () => {
    const dataset = createStructuredDataset([sourceDocument], "tables");

    expect(dataset.mode).toBe("tables");
    expect(dataset.columns).toEqual(
      expect.arrayContaining(["supplier", "quantity", "price", "source_document", "source_page"]),
    );
    expect(dataset.rows).toHaveLength(2);
    expect(dataset.rows[0]).toMatchObject({
      supplier: "ABC Ltd",
      quantity: "500",
      price: "250",
      source_document: "supplier-quotations.pdf",
      source_page: 7,
      extraction_method: "pdf-text",
    });
  });

  it("uses the text dataset mode when explicitly requested", () => {
    const dataset = createStructuredDataset([sourceDocument], "text");

    expect(dataset.mode).toBe("text");
    expect(dataset.columns).toContain("content");
    expect(dataset.rows[0]?.source_page).toBe(7);
  });

  it("rejects when no extracted document is ready", () => {
    expect(() => createStructuredDataset([], "tables")).toThrow(
      "Upload and extract at least one PDF before creating a dataset.",
    );
  });
});
