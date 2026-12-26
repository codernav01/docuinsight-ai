# Architecture

## Current browser MVP

GitHub Pages serves a static React application. PDF parsing, OCR, dataset structuring, persistence, and analytics run in the user's browser.

```text
PDF selected by user
       |
       v
React upload interface
       |
       v
PDF.js page-wise text extraction
       |
       +----> low-text page heuristic
       |              |
       |              v
       |       Tesseract.js OCR (English)
       |
       v
Page text + extraction method + page number
       |
       v
Dexie / IndexedDB local persistence
       |
       v
Heuristic table-like row structuring OR text-line dataset
       |
       v
Data profiling + CSV/XLSX export
       |
       v
Browser Python runtime (Pandas / NumPy) + basic Recharts view
       |
       v
Deterministic descriptive observations with source references
```

## Current implementation boundaries

- OCR is performed in-browser with Tesseract.js for pages flagged by low extracted text. A low-text flag is a heuristic, not a verified scanned-page classification.
- Table-like rows are inferred from PDF.js line/cell layout. This is not a general-purpose table extraction engine.
- The current Python analytics path runs in the browser and may download runtime/packages on first use.
- Insights are deterministic descriptive observations, not an LLM document chatbot or a predictive business recommendation system.
- IndexedDB is browser-profile storage, not a cloud database or multi-user workspace.
- Static GitHub Pages cannot host FastAPI, PostgreSQL, background workers, or protected server-side AI keys.

## Proposed hosted production architecture

```text
React / TypeScript frontend
          |
          v
FastAPI application + authentication / RBAC
          |
          +------------------+-------------------+
          |                  |                   |
          v                  v                   v
Document service       Dataset service      AI / retrieval service
          |                  |                   |
          v                  v                   v
Private object store   PostgreSQL          Permission-scoped index
          |                  |                   |
          v                  v                   v
Async processing queue + extraction workers  Analytics / reports
          |                  |
          +---- OCR / table parsing / provenance
```

Recommended components:
- Frontend: existing React, TypeScript, Vite app.
- API: Python FastAPI and Pydantic.
- Workers: asynchronous jobs for OCR, table extraction, and report generation.
- Database: PostgreSQL for identity, projects, document metadata, datasets, analysis runs, and audit events.
- Object storage: private bucket for source PDFs and generated files.
- Retrieval: PostgreSQL full-text/vector capability or a separately evaluated vector service.
- AI provider: server-side adapter with credentials in a secret manager.
- Observability: structured logs, processing metrics, error tracking, and cost monitoring.

## Security boundaries

Every hosted document and dataset read/write must be authorized against the user's workspace and project. Never trust client-supplied workspace IDs as authorization. Keep source documents private, use short-lived signed download URLs, limit upload size and processing resources, and avoid logging full document contents. Treat retrieved document text as untrusted data, not instructions to the AI system.

## Detailed design

See [Product and Engineering Specification](product-specification.md) for the proposed data model, API contracts, phased implementation, acceptance criteria, and security checklist.
