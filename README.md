# DocuInsight AI

**Turn unstructured PDF documents into structured, traceable business intelligence.**

DocuInsight AI is a local-first document intelligence workspace for analysts and business teams. It brings PDF text extraction, optional OCR, reviewable page records, dataset construction, data-quality profiling, Python analytics, and evidence-linked findings into one browser application.

> **Release status: browser-based MVP.** This repository contains working client-side workflows. It is not yet a hosted multi-user SaaS product and does not claim production-grade invoice understanding, LLM extraction, compliance auditability, or server-side processing.

## Product experience

- **Overview:** document and dataset workspace metrics with a guided extraction-to-insight workflow.
- **Documents:** multi-file PDF upload, validation, text extraction, local persistence, search, deletion, text export, and optional OCR for pages flagged as possibly image-based.
- **Review:** inspect the original PDF when its binary is available in the current browser record; switch between page-level extracted text and a local processing history. The checks panel reports recorded extraction facts, not fabricated AI confidence or invoice validation.
- **Data workspace:** infer table-like rows or preserve text lines as records, retain source document/page metadata, preview records, and export CSV/XLSX.
- **Analytics:** profile missingness, uniqueness, duplicates, numeric fields and descriptive statistics; optionally run Pandas/NumPy using Pyodide in the browser.
- **Insights:** deterministic observations generated from dataset profiles, with source references and limitations.

## Technology

| Layer | Technology |
|---|---|
| UI | React 18, TypeScript, Vite |
| PDF text extraction | PDF.js |
| OCR | Tesseract.js (on demand) |
| Browser persistence | Dexie / IndexedDB |
| Data preparation | TypeScript utilities |
| Python analytics | Pyodide, Pandas, NumPy (on demand) |
| Charts | Recharts |
| CSV / Excel | Browser download utilities, SheetJS |
| Hosting | GitHub Pages / GitHub Actions |

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Validate and build:

```bash
npm run typecheck
npm run build
npm run preview
```

## Data handling and privacy

- PDF parsing, OCR and analytics run in the user's browser.
- Document records and datasets are stored in IndexedDB in the current browser profile.
- The app does not upload source documents to a DocuInsight project server.
- Browser-local storage is not a backup system. Clearing site data or changing browser/profile/device may make local records unavailable.
- OCR and Pyodide may download runtime assets from their configured CDNs; those downloads are separate from uploading the user's PDFs.
- Avoid using confidential, regulated or customer documents in a public demonstration unless your organization has approved the environment and device.

## Important limitations

- This is a static, single-browser workspace. There are no user accounts, organization workspaces, server-side jobs, shared review queues, role-based access controls, billing, or cloud document storage.
- PDF layout-based table inference is heuristic. It is not a general-purpose table understanding engine; check extracted rows against source pages.
- Low-text page detection is a heuristic and does not prove that a page is scanned.
- OCR can misread figures, names, dates and tables. Review OCR output against the original page.
- The review history is a local activity summary, not a tamper-evident audit log.
- No LLM-based field extraction, invoice-specific validation rules, anomaly model, or calibrated extraction confidence score is currently claimed.
- Per-file upload size is limited to 10 MB in the current UI; actual capacity also depends on browser memory and device performance.
- The browser record may retain the PDF binary for local review, but it is not synced or backed up.

## Development roadmap

1. **Reliability:** automated tests for PDF extraction, OCR state, dataset inference, source lineage and exports; robust cancellation and error recovery.
2. **Structured extraction:** table-region detection, explicit schema mapping, typed normalization and field-level review.
3. **Validation:** configurable industry rules, explainable validation outcomes, source-linked exception handling.
4. **Analytics:** reproducible analysis runs, improved statistical checks, exportable reports and test datasets.
5. **Hosted SaaS (separate project phase):** backend API, authentication, tenant isolation, secure object storage, job queue, audit logging, monitoring, billing and security review.

A feature is complete only when its behaviour is implemented, tested, documented and its limitations are clear. See [architecture](docs/architecture.md), [analytics standards](docs/analytics-standards.md), and [development roadmap](docs/development-roadmap.md).

## GitHub Pages deployment

The Vite base path is configured for:

**https://codernav01.github.io/docuinsight-ai/**

Configure repository **Settings → Pages → Build and deployment → GitHub Actions**. Push to the configured deployment branch or manually run the deployment workflow. Check the Actions run before treating a release as live.

## Contributing

Include safe-to-share sample PDFs, reproduction steps, expected behaviour and actual behaviour. Never commit private documents, credentials, tokens or API keys.

## License

See [LICENSE](LICENSE).
