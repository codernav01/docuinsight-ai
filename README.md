# DocuInsight AI

**Transform PDFs into structured, traceable business intelligence.**

DocuInsight AI combines a local-first PDF analytics workspace with an optional hosted AI API for document-grounded Q&A and report drafting.

> **Release status: full-stack development foundation.** The browser MVP and a single-owner hosted AI backend are implemented on the upgrade branch. This is not yet a production multi-user SaaS release.

## What works in the browser

- Multi-PDF upload, PDF validation and a 10 MB per-file guardrail.
- PDF.js page-level text extraction and scanned-page detection.
- Optional Tesseract.js OCR for image-based pages.
- Local document and dataset persistence with Dexie / IndexedDB.
- Heuristic conversion of PDF text into reviewable table-like rows or text records, retaining source document and page metadata.
- Data-quality profiling, descriptive statistics, and on-demand Pandas + NumPy analytics through Pyodide.
- Recharts visualisations and deterministic, evidence-backed findings.
- CSV, Excel, extracted-text, and Markdown insight exports.

The browser workspace works without a backend or AI API key. Its data remains in the current browser profile.

## Hosted AI foundation (optional)

The upgrade adds a FastAPI service with:

- PDF ingestion with file signature, size, page and extracted-text limits.
- Reuse of browser-extracted/OCR page text, preserving page references.
- Overlap-aware text chunking and duplicate-file detection using SHA-256.
- Optional OpenAI embeddings; lexical retrieval fallback when embeddings are unavailable.
- Cosine-similarity ranking of stored embeddings.
- Grounded DocuChat Q&A and Markdown executive report generation using the OpenAI Responses API.
- Source citations containing document names and page numbers.
- Bearer-token protection for document listing, upload, deletion, chat and report endpoints.
- PostgreSQL persistence (SQLite is available for lightweight local development).
- Docker Compose setup and backend unit tests.

Embeddings are currently stored as JSON arrays in PostgreSQL and ranked in application code. This is **not pgvector** and is not intended for large-scale vector search. The backend stores extracted text chunks and metadata, not original PDF binaries.

## Important scope and security limitations

- Authentication is a **single shared API token** for a trusted owner/team. There are no individual accounts, roles, tenant boundaries or user-level document permissions.
- Anyone who receives that token can read, upload, query and delete every document in that API workspace. Do not give it to public website visitors or customers.
- The token is typed into the AI screen and kept in component memory only; it is not saved to local storage. It is still sent from the browser to the API on each request.
- Use HTTPS, private networking, a secret manager, backups, request rate limits, logging and a security review before hosting real business documents.
- The hosted API has no object-storage layer, background worker queue, malware scanning, audit trail, retention scheduler, SSO, per-user quotas or production-grade multi-tenant controls.
- PDF text extraction is not a guarantee of table accuracy. Validate all extracted rows, OCR text, units and page citations against the original PDF.
- The local browser workspace and hosted API are separate stores. Upload to the AI API is explicit; removing a local record does not automatically remove its hosted copy.

## Architecture

```text
Browser (React + TypeScript + Vite)
  PDF.js / Tesseract.js
        |
        +--> Dexie / IndexedDB --> structuring --> profiling / Pyodide
        |                                   --> deterministic insights / exports
        |
        +--> explicit upload (PDF + page text/OCR records)
                       |
                       v
             FastAPI + bearer token
                       |
            chunking + source page lineage
                       |
            embeddings (optional) / lexical fallback
                       |
            PostgreSQL JSON vectors + chunks
                       |
          retrieval --> OpenAI Responses API
                       |
               DocuChat / Markdown report
```

## Run the browser app

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Production build and type-check:

```bash
npm run typecheck
npm run build
npm run preview
```

## Run the API locally

Requirements: Docker Desktop / Docker Engine with Compose.

1. Copy `.env.example` to `.env`.
2. Set a long random `DOCUINSIGHT_API_TOKEN` and a strong `POSTGRES_PASSWORD`.
3. Add an OpenAI API key if you want embedding, chat and report generation. Keep it server-side.
4. Start the API and database:

```bash
docker compose up --build
```

API health: `http://localhost:8000/health`

Interactive API reference: `http://localhost:8000/docs`

Then open the frontend, navigate to **AI Assistant**, enter the backend URL and shared API token, connect, and explicitly upload a local PDF to the hosted index.

### API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/health` | Database-backed health check |
| GET | `/api/v1/documents` | List indexed documents |
| POST | `/api/v1/documents` | Index PDF and page records |
| DELETE | `/api/v1/documents/{id}` | Delete document and chunks |
| POST | `/api/v1/ai/chat` | Grounded Q&A with source citations |
| POST | `/api/v1/ai/report` | Executive Markdown report |

All `/api/v1` routes require `Authorization: Bearer <DOCUINSIGHT_API_TOKEN>`.

## GitHub Pages

The static site remains deployable at:

**https://codernav01.github.io/docuinsight-ai/**

GitHub Pages hosts only the React static frontend. It does not host the FastAPI service or PostgreSQL. Set `CORS_ORIGINS` on the API to the exact deployed frontend origin (and any local development origin you need). Do not put OpenAI credentials in Vite environment variables.

## Environment variables

See `.env.example`. Never commit `.env`, real API keys, production passwords or customer PDFs.

## Development checks

```bash
npm install --no-audit --no-fund
npm run build
python -m pip install -r backend/requirements.txt
cd backend
pytest -q
```

A GitHub Actions workflow runs frontend build/type-check and backend unit tests on pushes and pull requests.

## Licence

MIT. See [LICENSE](LICENSE).
