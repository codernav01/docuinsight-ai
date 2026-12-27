# Architecture

## Browser application

The React + TypeScript application is hosted as a static GitHub Pages site. PDF.js extracts text with page numbers. Tesseract.js handles pages flagged as image-based. Dexie stores document records, extracted text, original PDF blobs and generated datasets in the current browser profile.

Structured dataset generation is heuristic and intended for analyst review, not guaranteed table reconstruction. Profiling and deterministic findings are computed from the resulting rows. Pyodide runs Pandas and NumPy in-browser when requested.

## Optional hosted AI API

The FastAPI service is separate from GitHub Pages.

```text
React UI
  |  explicit upload of PDF + extracted/OCR page records
  v
FastAPI + shared Bearer token
  |
  +--> size / signature / page / text validation
  |
  +--> source-page text chunking
  |
  +--> PostgreSQL document and chunk records
  |         |
  |         +--> optional embedding arrays stored as JSON
  |
  +--> retrieval (cosine score when vectors exist; lexical fallback)
            |
            +--> OpenAI Responses API --> cited DocuChat answer
            +--> OpenAI Responses API --> cited Markdown report
```

The embedding arrays currently use SQLAlchemy JSON storage and an application-side cosine scan. This is intentionally a portable starter, not a pgvector implementation. A production high-volume deployment should use pgvector or a managed vector database, migrations, and indexed nearest-neighbour search.

## Security boundary

The API currently uses one shared Bearer token. It protects routes from unauthenticated access but does not provide individual user identity or tenant isolation. Every token holder accesses the same document collection. Use only for a private owner/trusted-team environment until proper per-user authentication, authorization, tenant-scoped queries, rate limits, audit logs and secret rotation are added.

The browser asks the user to enter the token and holds it only in component memory; it is transmitted to the API on requests. It is not stored in local storage or bundled into the frontend. Never distribute the shared token to anonymous users.

## Data handling

- Local documents and datasets remain in IndexedDB until the user explicitly uploads a document to the hosted API.
- The API persists document metadata, page numbers, extracted text chunks and optional embeddings.
- The API does not retain the original PDF binary.
- Local deletion and hosted deletion are separate operations.
- OCR quality and table structure need human validation against the source PDF.

## Production architecture work still required

Per-user identity and access control, tenant scoping, encrypted object storage, pgvector, background processing, malware scanning, upload quotas, provider rate limits, usage metering, structured audit events, retention/deletion policies, automated database migrations, backup/restore drills, monitoring, TLS, and a formal security review.
