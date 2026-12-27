# Development roadmap

This roadmap distinguishes what exists in the current browser MVP from what remains to be engineered. A planned item is not implemented merely because a related UI screen or utility exists.

## Verified current MVP

- [x] React + TypeScript + Vite browser application.
- [x] Multi-PDF upload and drag-and-drop with 10 MB per-file guardrail.
- [x] PDF.js text extraction with page numbers.
- [x] Low-text page heuristic.
- [x] In-browser English OCR with Tesseract.js for flagged pages.
- [x] Dexie / IndexedDB document and dataset persistence.
- [x] Candidate dataset creation from heuristic table-like rows or text lines.
- [x] CSV and XLSX export utilities.
- [x] Data profiling for missingness, duplicates, uniqueness, and numeric summaries.
- [x] Browser-based Python/Pandas/NumPy analytics path.
- [x] Basic Recharts visualization.
- [x] Deterministic descriptive observations with evidence references and limitations.

## Phase 0 — Baseline and engineering safety

- [x] Document verified capabilities and known limitations.
- [x] Add GitHub Actions TypeScript and production-build validation workflow.
- [x] Add deterministic unit tests for parsing, profiling, cleaning, OCR quality, and structuring logic.
- [ ] Add safe text/scanned/mixed/multi-page table PDF fixtures.
- [x] Document a manual regression checklist and release gates; browser matrix execution remains pending.

## Phase 1 — Extraction reliability

- [ ] Separate page states: text extracted, OCR required, OCR running, review required, reviewed, failed.
- [ ] Show OCR confidence and method per page; do not imply confidence proves correctness.
- [ ] Add OCR retry/cancellation and recoverable errors.
- [ ] Add source-page preview beside extracted text/table.
- [ ] Introduce a table extraction adapter behind a stable interface.
- [ ] Evaluate ruled/unruled, merged-cell, rotated, multi-page, and scanned-table cases against labelled fixtures.
- [ ] Preserve cell/table coordinates and page-level provenance where available.
- [ ] Keep heuristic extraction as a fallback clearly labelled as inferred.

## Phase 2 — Structured datasets and data quality

- [ ] Editable schema and column mapping.
- [ ] Row/cell review and approval.
- [ ] Keep immutable raw extraction separate from curated datasets.
- [ ] Normalize dates, currencies, percentages, decimal locales, and units with preview.
- [ ] Distinguish blank, zero, not reported, and OCR uncertainty.
- [ ] Add reversible transformation log and dataset versioning.
- [ ] Add dataset lineage sheet to exports.

## Phase 3 — Analytics and BI

- [ ] Metric definition registry with formula, unit, period, filters, and exclusions.
- [ ] Reproducible analysis runs against versioned datasets.
- [ ] Descriptive, comparative, trend, distribution, and suitable inferential analysis.
- [ ] Validate assumptions before hypothesis tests/regression.
- [ ] Add configurable charts, filters, drill-down, and export.
- [ ] Persist chart and analysis configuration.

## Phase 4 — Evidence-grounded AI

- [ ] Page/section aware document chunking and retrieval.
- [ ] Citation-bearing answers with document, page, and supporting excerpt.
- [ ] Explicit abstention when source evidence is absent.
- [ ] Protect against prompt injection in document content.
- [ ] Evaluate retrieval precision, citation correctness, and answer faithfulness.
- [ ] Generate insight drafts only from persisted deterministic analysis results.

## Phase 5 — Executive reporting

- [ ] Template-driven report sections: scope, sources, extraction, data quality, methodology, KPIs, findings, risks, recommendations, limitations, appendix.
- [ ] Pull numeric figures from saved analysis run IDs.
- [ ] Include document/page citations and generation timestamp.
- [ ] Add PDF executive report and polished XLSX workbook exports.

## Phase 6 — Hosted production platform

- [ ] FastAPI backend and versioned REST API.
- [ ] PostgreSQL and private object storage.
- [ ] Async job queue and processing workers.
- [ ] Authentication, RBAC, workspace/project isolation.
- [ ] Audit, retention/deletion, backup/restore, rate limits, quotas.
- [ ] Server-side AI provider adapter and secret management.
- [ ] Staging environment, monitoring, security review, and controlled production promotion.

## Release rules

1. Keep feature work on dedicated branches; do not commit directly to main.
2. Each milestone is a separate pull request.
3. CI typecheck/build must pass, and critical behavior needs automated or reproducible manual tests.
4. Review extraction accuracy against known fixtures; do not claim a generic accuracy percentage without a benchmark.
5. Never send customer documents to third-party AI services without clear disclosure and user consent.
6. Do not call the static GitHub Pages app a hosted multi-user platform.

See [Product and Engineering Specification](product-specification.md) and [Architecture](architecture.md) for detailed design.
