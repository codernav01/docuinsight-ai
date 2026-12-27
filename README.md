# DocuInsight AI

**Turn unstructured PDF documents into structured, traceable business intelligence.**

DocuInsight AI is a browser-based document intelligence workspace. It helps users move from PDF source pages to extracted text, OCR-assisted page content, candidate structured datasets, data-quality profiling, analytics, and evidence-linked observations.

**Live application:** https://codernav01.github.io/docuinsight-ai/  
**Product and engineering specification:** [docs/product-specification.md](docs/product-specification.md)  
**Development roadmap:** [docs/development-roadmap.md](docs/development-roadmap.md)  
**Architecture:** [docs/architecture.md](docs/architecture.md)  
**Quality and release guide:** [docs/QUALITY-AND-RELEASE-GUIDE.md](docs/QUALITY-AND-RELEASE-GUIDE.md)  
**AI security design:** [docs/AI-INTEGRATION-SECURITY-DESIGN.md](docs/AI-INTEGRATION-SECURITY-DESIGN.md)  
**Readiness checklist:** [docs/implementation-readiness-checklist.md](docs/implementation-readiness-checklist.md)

> **Current release:** browser-based MVP. OCR, dataset creation, profiling, exports, in-browser Python analytics, basic charts, and deterministic observations are present in the codebase. Their accuracy and supported document layouts are limited; see the capability notes below. A hosted multi-user AI platform is not yet available.

## Current capabilities

- Multiple PDF upload and drag-and-drop.
- Browser-side text extraction using PDF.js, preserving page numbers.
- Low-text page flagging to identify pages that may need OCR.
- English OCR with Tesseract.js for flagged pages.
- Local document and dataset persistence using Dexie / IndexedDB.
- Candidate dataset generation from extracted table-like lines or page text.
- CSV and XLSX exports.
- Data profiling: missing values, uniqueness, numeric summaries, and potential duplicate rows.
- On-demand browser Python runtime for Pandas / NumPy analytics.
- Basic Recharts visualization.
- Deterministic data-quality and numeric-range observations with source references and limitations.

## Important capability boundaries

- Low-text detection is a heuristic; it does not prove a page is scanned.
- OCR output can contain recognition errors. Review it against the source PDF.
- Current table structuring is heuristic and based on PDF.js line/cell layout. It is not a universal table extraction engine and may not correctly reconstruct merged cells, multi-page tables, complex layouts, or scanned tables.
- Numeric parsing and profiling are exploratory aids, not a substitute for domain-specific validation.
- Current insights are deterministic descriptive observations, not an LLM-based document chatbot, predictive model, or verified business recommendation engine.
- Python analytics run in the browser; the first run may download a runtime and packages and requires a capable device/network.
- Each PDF has a 10 MB per-file UI limit. Browser memory and device performance may impose lower practical limits.
- Data is stored in the current browser profile. Clearing site data can remove the workspace.
- The static application has no hosted user accounts, shared cloud workspaces, server-side jobs, or tenant-isolated document storage.
- Do not upload confidential or regulated material to a public demonstration without organizational approval.
- See the [quality and release guide](docs/QUALITY-AND-RELEASE-GUIDE.md) for a manual browser smoke-test procedure.
- The proposed AI security boundary is documented in [AI integration and security design](docs/AI-INTEGRATION-SECURITY-DESIGN.md); it is not an enabled feature.

## Technology

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| PDF text extraction | PDF.js |
| OCR | Tesseract.js (English in current implementation) |
| Browser persistence | Dexie / IndexedDB |
| Analytics | TypeScript utilities; browser Python runtime with Pandas / NumPy |
| Visualization | Recharts |
| Spreadsheet export | SheetJS |
| Hosting | GitHub Pages |

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run typecheck
npm run build
npm run dev
```

## GitHub Pages deployment

The Vite base path is configured for:

https://codernav01.github.io/docuinsight-ai/

The repository includes a GitHub Actions deployment workflow at `.github/workflows/deploy.yml`. GitHub Pages must use **GitHub Actions** as its deployment source. The deployment workflow currently runs on pushes to `main`, not on feature branches.

## Product direction

The longer-term goal is to support a complete, reviewable workflow:

```text
PDFs
  -> page-wise text extraction and OCR
  -> table / content extraction with source lineage
  -> reviewed structured datasets
  -> data quality and approved transformations
  -> reproducible Python analytics
  -> BI dashboards
  -> evidence-grounded document Q&A
  -> findings and recommendations
  -> executive PDF / Excel reports
```

The detailed target requirements, architecture, proposed data model, API contracts, development phases, and acceptance criteria are documented in [docs/product-specification.md](docs/product-specification.md).

## Security and data handling

The current MVP does not require API keys or a project backend. Never commit credentials, private business PDFs, or API keys to this public repository. Before adding hosted AI or cloud processing, implement server-side secret management, user consent, access control, private storage, retention/deletion controls, auditability, and tenant isolation.

## Contributing

Issues and pull requests are welcome. Include safe-to-share sample documents, clear reproduction steps, expected behaviour, actual behaviour, and screenshots/logs with sensitive information removed.

## License

MIT. See [LICENSE](LICENSE).
