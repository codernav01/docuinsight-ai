# Development roadmap

## Current branch: enterprise review experience

- [x] Separate review workspace with document selector.
- [x] Original PDF preview when the source Blob is retained locally.
- [x] Page-level extracted text view with extraction method.
- [x] Local processing history with explicit non-compliance disclaimer.
- [x] Extraction checks based only on recorded document facts.
- [x] Dark teal enterprise visual system and responsive review layout.
- [ ] Automated UI and service tests for the new review experience.
- [ ] Cross-browser and mobile PDF preview verification.

## Milestone 1 — Reliable PDF workspace

- [x] Multi-file PDF upload and 10 MB per-file guardrail.
- [x] Browser-side PDF text extraction and page references.
- [x] Low-text page heuristic.
- [x] IndexedDB document persistence.
- [x] OCR pipeline for pages flagged by the heuristic.
- [ ] Extraction cancellation, retry and stronger error recovery.
- [ ] Storage quota visibility and exportable workspace backup.

## Milestone 2 — Structured data

- [x] Heuristic table-like row inference.
- [x] Text-line record fallback.
- [x] Source document and page lineage on records.
- [x] Dataset preview and CSV/XLSX export.
- [ ] User-controlled schema/column mapping.
- [ ] Typed date, currency, percentage, quantity and unit normalization.
- [ ] Field-level correction and review state.

## Milestone 3 — Analytics and evidence

- [x] Missingness, uniqueness, duplicates and numeric summaries.
- [x] Optional browser-based Pandas/NumPy runtime.
- [x] Deterministic insight generation with limitations and source references.
- [x] Charting and Markdown insight export.
- [ ] Automated tests and reproducible analysis snapshots.
- [ ] Configurable validation rules with explainable outcomes.
- [ ] Statistical methods with assumption checks and uncertainty reporting.

## Milestone 4 — Product readiness

- [ ] Representative, permission-cleared evaluation PDFs and expected outputs.
- [ ] Extraction quality metrics (precision/recall or field-level accuracy where applicable).
- [ ] Accessibility, keyboard and screen-reader review.
- [ ] Performance testing on large and image-heavy PDFs.
- [ ] Threat modelling and privacy review.
- [ ] Versioned release notes and support documentation.

## Milestone 5 — Hosted SaaS (separate scope)

- [ ] Backend API and asynchronous workers.
- [ ] Authentication, organizations and role-based access.
- [ ] Private storage, encryption, retention and deletion workflows.
- [ ] Tenant isolation, audit logs and backup/restore.
- [ ] Monitoring, rate limiting and incident response.
- [ ] Billing, usage metering and support operations.

A UI screen alone does not make a capability complete. Each milestone requires working behaviour, tests or repeatable manual checks, documentation, and a successful production build. Do not describe future hosted capabilities as live features.
