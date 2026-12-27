# Quality and Release Guide

This guide defines repeatable local checks for DocuInsight AI. It does not claim that unimplemented hosted services are available.

## Required checks

Run with Node.js 22:

```bash
npm ci
npm run typecheck
npm test
npm run build
```

## Browser smoke test

1. Open the app in a current Chromium-based browser and Firefox.
2. Upload a text PDF, a scanned PDF, a mixed PDF, a malformed PDF, and a PDF larger than the configured UI limit.
3. Confirm page count and extracted page text against the source PDF.
4. Run OCR only for pages flagged for review. Compare OCR output to the original page; treat confidence as a review signal, not an accuracy probability.
5. Create both table-like and text-line datasets. Compare every row against the source page.
6. Confirm source filename, physical page number, and extraction method remain available.
7. Export CSV and XLSX; reopen both files and check Unicode, empty cells, columns, and row count.
8. Run profiling and browser Python analytics. Verify the displayed row count and basic summaries against a small known dataset.
9. Create a cleaned copy and confirm the original dataset is unchanged.
10. Reload the app and confirm IndexedDB persistence. Clear only test data after the run.

Record browser/version, OS, sample file hashes, file sizes, page counts, observed timings, errors, and pass/fail per step. Do not upload confidential documents as test fixtures.

## Supported behavior and constraints

- Current OCR uses the English Tesseract language model.
- Table inference is heuristic and must be manually reviewed.
- PDFs above the configured 10 MB limit are rejected by the current UI.
- The application is local-first in the current GitHub Pages deployment. Browser storage is not cloud backup.
- No LLM Q&A, RAG, authentication, multi-user workspace, cloud database, or hosted report worker is enabled by this guide.

## Release gates

A release candidate requires a green CI run, reviewed PR diff, passing automated tests and production build, successful browser smoke test, known-limitations record, and owner approval to merge and publish.
