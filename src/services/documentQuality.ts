import type { ExtractedPage } from "../types";

export interface OcrQualitySummary {
  pagesProcessed: number;
  confidenceSampleSize: number;
  averageConfidence: number | null;
  lowConfidencePages: number[];
}

/**
 * Summarize the confidence scores returned by Tesseract.js.
 * Confidence is a review signal, not a calibrated probability of correctness.
 */
export function summarizeOcrQuality(
  pages: ExtractedPage[],
  lowConfidenceThreshold = 70,
): OcrQualitySummary {
  const ocrPages = pages.filter((page) => page.extractionMethod === "ocr");
  const scores = ocrPages
    .map((page) => ({ pageNumber: page.pageNumber, confidence: page.confidence }))
    .filter((item): item is { pageNumber: number; confidence: number } =>
      typeof item.confidence === "number" &&
      Number.isFinite(item.confidence) &&
      item.confidence >= 0 &&
      item.confidence <= 100,
    );

  return {
    pagesProcessed: ocrPages.length,
    confidenceSampleSize: scores.length,
    averageConfidence: scores.length
      ? scores.reduce((total, item) => total + item.confidence, 0) / scores.length
      : null,
    lowConfidencePages: scores
      .filter((item) => item.confidence <= lowConfidenceThreshold)
      .map((item) => item.pageNumber),
  };
}
