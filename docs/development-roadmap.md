# Development roadmap

## Existing browser foundation

- [x] Multi-PDF upload, validation and PDF.js extraction
- [x] Scanned-page detection and Tesseract.js OCR option
- [x] Local IndexedDB workspace
- [x] Heuristic dataset structuring with source document/page metadata
- [x] Type inference, missingness, duplicates and descriptive profiling
- [x] In-browser Pandas / NumPy analysis using Pyodide
- [x] Recharts visualisation, deterministic evidence-backed findings and exports

## Hosted AI foundation on the upgrade branch

- [x] FastAPI backend and PostgreSQL schema
- [x] Protected document upload/list/delete endpoints
- [x] PDF/page-text validation and duplicate fingerprinting
- [x] Page-aware text chunking
- [x] Optional OpenAI embedding generation
- [x] Application-side cosine retrieval and lexical fallback
- [x] Grounded DocuChat with page citations
- [x] Executive Markdown report generator
- [x] React AI Assistant screen and explicit local-to-cloud upload
- [x] Docker Compose development setup
- [x] Backend unit tests and CI workflow

## Before a public SaaS release

- [ ] Individual login, role-based access, tenant isolation and user-scoped documents
- [ ] pgvector / managed vector database and indexed retrieval
- [ ] Database migrations and schema versioning
- [ ] Persistent original-file storage and malware scanning
- [ ] OCR/table-extraction worker queue, retry and cancellation
- [ ] Advanced table detection, column mapping and validation review
- [ ] AI evaluation datasets, grounding tests and regression suite
- [ ] Usage limits, provider cost controls, rate limiting and audit trails
- [ ] Encryption, key rotation, retention and deletion workflows
- [ ] Monitoring, backups, restore tests and incident response
- [ ] External penetration/security review and production smoke tests

Do not mark a capability complete merely because an interface or API endpoint exists. Validate it against representative documents, failure cases and real hosting before release.
