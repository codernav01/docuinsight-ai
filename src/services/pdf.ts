import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { ExtractedPage } from "../types";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface PdfExtractionResult {
  pageCount: number;
  pages: ExtractedPage[];
  fullText: string;
  scannedPageNumbers: number[];
}

export async function extractPdf(file: File, documentId: string): Promise<PdfExtractionResult> {
  const data = await file.arrayBuffer();
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  const pages: ExtractedPage[] = [];
  const scannedPageNumbers: number[] = [];

  for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
    const page = await pdf.getPage(pageNumber);
    const content = await page.getTextContent();
    const text = content.items
      .map((item) => ("str" in item ? item.str : ""))
      .join(" ")
      .replace(/\\s+/g, " ")
      .trim();

    if (text.length < 20) scannedPageNumbers.push(pageNumber);
    pages.push({ documentId, pageNumber, text });
  }

  return {
    pageCount: pdf.numPages,
    pages,
    fullText: pages.map((page) => page.text).join("\\n\\n"),
    scannedPageNumbers,
  };
}
