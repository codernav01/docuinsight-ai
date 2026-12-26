import { describe, expect, it } from "vitest";
import { summarizeOcrQuality } from "./documentQuality";
import type { ExtractedPage } from "../types";

const page = (
  pageNumber: number,
  extractionMethod: ExtractedPage["extractionMethod"],
  confidence?: number,
): ExtractedPage => ({
  documentId: "doc-1",
  pageNumber,
  text: "sample text",
  lines: [],
  extractionMethod,
  ...(confidence === undefined ? {} : { confidence }),
});

describe("summarizeOcrQuality", () => {
  it("counts OCR pages and averages valid confidence values only", () => {
    const result = summarizeOcrQuality([
      page(1, "pdf-text"),
      page(2, "ocr", 90),
      page(3, "ocr", 60),
      page(4, "ocr", Number.NaN),
      page(5, "ocr", 120),
    ]);

    expect(result.pagesProcessed).toBe(4);
    expect(result.confidenceSampleSize).toBe(2);
    expect(result.averageConfidence).toBe(75);
    expect(result.lowConfidencePages).toEqual([3]);
  });

  it("handles OCR output without confidence values", () => {
    const result = summarizeOcrQuality([page(1, "ocr")]);

    expect(result.pagesProcessed).toBe(1);
    expect(result.confidenceSampleSize).toBe(0);
    expect(result.averageConfidence).toBeNull();
    expect(result.lowConfidencePages).toEqual([]);
  });

  it("returns an empty summary when no OCR pages exist", () => {
    expect(summarizeOcrQuality([page(1, "pdf-text")])).toEqual({
      pagesProcessed: 0,
      confidenceSampleSize: 0,
      averageConfidence: null,
      lowConfidencePages: [],
    });
  });
});
