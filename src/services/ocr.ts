import { createWorker } from "tesseract.js";
import * as pdfjsLib from "pdfjs-dist";
import type { ExtractedPage } from "../types";

export interface OcrProgress {
  status: string;
  progress: number;
}

export async function ocrPdfPages(
  file: File,
  documentId: string,
  pageNumbers: number[],
  onProgress?: (progress: OcrProgress) => void,
): Promise<ExtractedPage[]> {
  if (!pageNumbers.length) return [];

  const pdf = await pdfjsLib.getDocument({ data: new Uint8Array(await file.arrayBuffer()) }).promise;
  let worker: Awaited<ReturnType<typeof createWorker>> | null = null;
  const pages: ExtractedPage[] = [];

  try {
    // Create the worker inside the guarded block so the PDF is also destroyed
    // when the OCR language data or worker initialization fails.
    worker = await createWorker("eng", 1, {
      logger: (message) => onProgress?.({
        status: message.status,
        progress: typeof message.progress === "number" ? message.progress : 0,
      }),
    });

    for (const pageNumber of pageNumbers) {
      const page = await pdf.getPage(pageNumber);
      const viewport = page.getViewport({ scale: 2 });
      const canvas = document.createElement("canvas");
      canvas.width = Math.ceil(viewport.width);
      canvas.height = Math.ceil(viewport.height);

      try {
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Could not create a canvas for OCR.");

        await page.render({ canvasContext: context, viewport }).promise;
        const result = await worker.recognize(canvas);
        const text = result.data.text.trim();
        const lines = text.split(/\\r?\\n/).map((line) => line.trim()).filter(Boolean).map((line) => ({
          text: line,
          cells: line.split(/\\t|\\s{2,}|\\s*\\|\\s*/).map((cell) => cell.trim()).filter(Boolean),
          y: 0,
        }));

        pages.push({
          documentId,
          pageNumber,
          text,
          lines,
          extractionMethod: "ocr",
          confidence: result.data.confidence,
        });
      } finally {
        // Release large page canvases even if rendering or recognition fails.
        canvas.width = 0;
        canvas.height = 0;
      }
    }
  } finally {
    try {
      await worker?.terminate();
    } finally {
      await pdf.destroy();
    }
  }

  return pages;
}
