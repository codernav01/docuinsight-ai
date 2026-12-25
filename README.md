# DocuInsight AI

**Turn unstructured PDF documents into structured, traceable business intelligence.**

DocuInsight AI is a multi-industry document intelligence workspace. Its goal is to help analysts move from source PDFs to extracted content, structured datasets, data-quality checks, exploratory analysis, and evidence-backed business findings.

> **Project status: phased MVP.** The browser-based workspace supports PDF text extraction, optional OCR for low-text pages, local persistence, dataset structuring, basic profiling, and in-browser Pandas/NumPy summaries. Selective page-range extraction is available. Reliable table reconstruction and a full automated executive-report pipeline remain under development.

## Product principles

- **Local-first privacy:** the GitHub Pages MVP processes files in the user's browser. Documents are not uploaded to a project server.
- **Traceability:** extracted content should retain its source document and page reference.
- **Evidence before narrative:** analytical claims must be supported by reproducible calculations and source evidence.
- **Industry-flexible:** the roadmap covers procurement, finance, inventory, HR, logistics, supplier intelligence, and market research.
- **Honest limitations:** scanned PDFs require OCR, and tables must be validated before they are treated as reliable datasets.

## Current MVP features

- Multiple PDF selection and drag-and-drop upload.
- PDF validation and a 10 MB per-file guardrail.
- Browser-side text extraction using PDF.js.
- Page count and low-text-page detection to flag likely scanned pages.
- Local document metadata and extracted text persistence using IndexedDB (Dexie).
- Document search, deletion, and extracted-text download.
- Initial dataset profiling utilities for missingness, uniqueness, numeric summaries, and duplicate rows.

## Technology

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite |
| PDF text extraction | PDF.js |
| Browser persistence | Dexie / IndexedDB |
| Analytics utilities | TypeScript and Pyodide (Python, Pandas, NumPy in the browser) |
| Visualization | Recharts (planned UI integration) |
| Spreadsheet export | SheetJS (utilities scaffolded) |
| Hosting and CI/CD | GitHub Actions, GitHub Pages |

## Run locally

Requirements: Node.js 20.19+ or 22.12+ and npm.

```bash
npm install
npm run dev
```

Create and preview a production build:

```bash
npm run typecheck
npm run build
npm run preview
```

## GitHub Pages deployment

The Vite base path is configured for:

**https://codernav01.github.io/docuinsight-ai/**

1. Open repository **Settings → Pages**.
2. Set **Build and deployment → Source** to **GitHub Actions**.
3. Push changes to `main`, or run the deployment workflow manually from the Actions tab.
4. Inspect the workflow run for build and deployment status.

## Important limitations

- Text-based PDF extraction only; OCR is not implemented.
- A low-text page is a heuristic flag, not proof that a page is scanned.
- Reliable PDF table extraction and conversion into structured business records are not yet implemented.
- The current interface limits each PDF to 10 MB. Actual capacity also depends on browser memory and device performance.
- Data is stored in the current browser profile. Clearing site data can remove the saved workspace.
- The static site does not provide user accounts, server-side jobs, shared workspaces, or unlimited cloud processing.
- The first implementation stores extracted text and metadata, not the original PDF binary.
- Users should not upload confidential or regulated documents to a public demonstration environment without their organization's approval.

## Roadmap

### Phase 1 — PDF foundation
- [x] Multi-file PDF upload interface
- [x] Browser-side text extraction
- [x] Page-level text extraction results
- [x] Local document metadata and text persistence
- [ ] OCR pipeline for scanned pages
- [ ] Extraction cancellation and richer error recovery\n- [ ] Larger-file and long-document performance testing

### Phase 2 — Structured data
- [ ] PDF table detection and extraction
- [ ] Column mapping and schema suggestions
- [ ] Date, currency, unit, and numeric normalization
- [ ] Page-level source lineage for extracted records
- [ ] Validated CSV and Excel dataset exports

### Phase 3 — Analytics
- [ ] Dataset creation and preview UI
- [ ] Missing-value, duplicate, and type validation
- [ ] EDA and statistical summaries
- [ ] Industry-specific metrics and validation rules
- [ ] Reproducible analysis runs and charts

### Phase 4 — Business intelligence
- [ ] Evidence-backed finding generation
- [ ] Risk and opportunity identification
- [ ] Recommendations linked to supporting records
- [ ] Executive report export
- [ ] Example case studies and evaluation datasets

See [the development roadmap](docs/development-roadmap.md) and [architecture notes](docs/architecture.md).

## Security and data handling

The current MVP requires no API keys or backend secrets. Never commit private business PDFs, credentials, or API keys to this public repository. Browser-local processing reduces server-side data exposure, but it is not a substitute for a security review before handling sensitive organizational information.

## Contributing

Issues and pull requests are welcome. Please include safe-to-share sample files, reproduction steps, expected behaviour, and actual behaviour.

## License

MIT. See [LICENSE](LICENSE).
