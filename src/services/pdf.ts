import * as pdfjsLib from "pdfjs-dist";
import pdfWorkerUrl from "pdfjs-dist/build/pdf.worker.min.mjs?url";
import type { ExtractedLine, ExtractedPage } from "../types";

pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorkerUrl;

export interface PdfExtractionResult {
  pageCount: number;
  pages: ExtractedPage[];
  fullText: string;
  scannedPageNumbers: number[];
}

interface PositionedText {
  text: string;
  x: number;
  y: number;
  width: number;
}

function buildLines(items: PositionedText[]): ExtractedLine[] {
  const groups: Array<{ y: number; items: PositionedText[] }> = [];

  for (const item of items) {
    let group = groups.find((candidate) => Math.abs(candidate.y - item.y) <= 3);
    if (!group) {
      group = { y: item.y, items: [] };
      groups.push(group);
    }
    group.items.push(item);
  }

  return groups
    .sort((a, b) => b.y - a.y)
    .map((group) => {
      const ordered = group.items.sort((a, b) => a.x - b.x);
      const cells: string[] = [];
      let previous: PositionedText | undefined;

      for (const item of ordered) {
        const gap = previous ? item.x - (previous.x + previous.width) : 0;
        if (!cells.length || gap > 18) {
          cells.push(item.text.trim());
        } else {
          cells[cells.length - 1] = (cells[cells.length - 1] + " " + item.text.trim()).trim();
        }
        previous = item;
      }

      const cleanCells = cells.filter(Boolean);
      return {
        text: cleanCells.join(cleanCells.length > 1 ? " | " : " ").replace(/\s+/g, " ").trim(),
        cells: cleanCells,
        y: group.y,
      };
    })
    .filter((line) => line.text.length > 0);
}

export interface PdfPageRange {
  startPage: number;
  endPage: number;
}

export interface PdfPageRange {
  startPage: number;
  endPage: number;
}

export async function extractPdf(
  file: File,
  documentId: string,
  pageRange?: PdfPageRange,
): Promise<PdfExtractionResult> {
  const data = new Uint8Array(await file.arrayBuffer());
  const pdf = await pdfjsLib.getDocument({ data }).promise;
  const pageCount = pdf.numPages;
  const pages: ExtractedPage[] = [];
  const scannedPageNumbers: number[] = [];
  const startPage = pageRange?.startPage ?? 1;
  const endPage = pageRange?.endPage ?? pageCount;

  if (!Number.isInteger(startPage) || !Number.isInteger(endPage) || startPage < 1 || endPage < startPage || endPage > pageCount) {
    await pdf.destroy();
    throw new Error(`Invalid page range. Enter whole page numbers between 1 and ${pageCount}, with the start page not greater than the end page.`);
  }

  try {
    for (let pageNumber = startPage; pageNumber <= endPage; pageNumber += 1) {
      const page = await pdf.getPage(pageNumber);
      const content = await page.getTextContent();
      const positioned: PositionedText[] = [];

      for (const item of content.items) {
        if (!("str" in item) || typeof item.str !== "string" || !item.str.trim()) continue;
        const matrix = ("transform" in item ? item.transform : undefined) as unknown as number[] | undefined;
        const x = matrix?.[4] ?? 0;
        const y = matrix?.[5] ?? 0;
        const width = ("width" in item ? Number(item.width) : 0) || 0;
        positioned.push({ text: item.str, x, y, width });
      }

      const lines = buildLines(positioned);
      const text = lines.map((line) => line.text).join("\\n").trim();
      if (text.length < 20) scannedPageNumbers.push(pageNumber);

      pages.push({ documentId, pageNumber, text, lines, extractionMethod: "pdf-text" });
      page.cleanup();
    }
  } finally {
    await pdf.destroy();
  }

  return {
    pageCount,
    pages,
    fullText: pages.map((page) => page.text).join("\\n\\n"),
    scannedPageNumbers,
  };
}
