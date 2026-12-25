# Architecture

## Current release: local-first browser application

GitHub Pages serves a static React application. Document processing and analysis execute in the user's browser.

```text
PDF selected by user
  -> React upload and validation
  -> PDF.js page text + layout positions
  -> Dexie / IndexedDB document record
  -> Optional Tesseract.js OCR for heuristic low-text pages
  -> Dataset inference (table-like rows or text records)
  -> TypeScript profile + optional Pyodide/Pandas/NumPy
  -> Deterministic evidence-linked observations
  -> CSV / XLSX / text / Markdown exports
```

## Review experience

The Review workspace has three source-oriented views:

- **Source document:** renders the original PDF from a locally retained Blob when available.
- **Extracted text:** shows page-level text and whether it came from PDF text extraction or OCR.
- **Audit trail:** shows available local processing metadata and scan heuristics. This is not a tamper-proof or server-side compliance audit trail.

The validation panel intentionally displays only facts available in the current document record. It does not fabricate field confidence, invoice totals, pass/fail rules or anomaly scores.

## Data model

- `DocumentRecord`: file metadata, status, optional locally retained PDF Blob, page records and scan flags.
- `ExtractedPage`: document ID, page number, text, positioned lines, extraction method and optional OCR confidence.
- `StructuredDatasetRecord`: inferred columns and rows, source document IDs/names, industry label and extraction notes.
- `BusinessInsight`: deterministic observation, metric, source evidence and limitation.

## Privacy and hosting constraints

GitHub Pages cannot host a Python API, database server, background queue or secure multi-tenant processing service. The current app does not transmit uploaded PDFs to a DocuInsight backend. IndexedDB is browser-profile storage, not cloud storage or a backup.

## Future hosted architecture (not implemented)

A production SaaS edition would require a separately designed and secured system, potentially:

- API: FastAPI or equivalent with authenticated, versioned endpoints.
- Identity: secure authentication, session lifecycle, organization membership and role-based access.
- Storage: private object storage, encryption, retention policies and signed access.
- Data: PostgreSQL with tenant isolation and migration strategy.
- Jobs: queue + isolated workers for PDF parsing, OCR and analytics.
- Governance: append-only audit events, access logging, deletion workflows and backup/restore.
- Operations: monitoring, alerting, rate limits, abuse controls, vulnerability management and incident response.
- Commercial: subscription entitlements, metering, payment integration and support workflows.

This future architecture must not be represented as available in the static MVP until implemented, tested and reviewed.
