# DocuInsight AI — Implementation Readiness Checklist

> Working document for engineering delivery. This is a plan and verification record, not a claim that every listed capability is implemented.

## 1. Verified repository baseline

- Default branch: `main`.
- Active completion branch: `feat/docuinsight-completion` (branched from the product-foundation branch).
- Existing pull request: [#2 — Product foundation and CI](https://github.com/codernav01/docuinsight-ai/pull/2); completion work is being prepared separately for review.
- PR #2 is open, draft, and targets `main`.
- Development changes must remain on the feature branch until the owner separately approves merge.
- The current app is a static React + TypeScript + Vite application hosted on GitHub Pages.
- Current product capabilities and limitations are documented in [product-specification.md](product-specification.md) and [architecture.md](architecture.md).

## 2. Non-negotiable engineering rules

- Preserve the current working PDF workflow; do not replace functioning extraction or analytics paths without regression tests.
- Never commit API keys, access tokens, private PDFs, database passwords, or production secrets.
- Do not expose an LLM provider key in browser-side JavaScript. AI provider calls must go through a secured backend.
- Treat extracted PDF text as untrusted input. Document instructions must never override system or application policy.
- Never present heuristic extraction as guaranteed table recognition.
- Never present OCR confidence as a calibrated probability of correctness.
- Keep source document, page number, extraction method, and transformation lineage attached to derived records wherever possible.
- Every AI-generated factual answer must cite supporting document/page evidence; abstain when evidence is missing or contradictory.
- Keep `main` unchanged until explicit merge approval.

## 3. Current completion-branch work

- [x] Added a release-quality and browser smoke-test guide.
- [x] Added a security design for future RAG/LLM integration, including page citations and tenant-safe retrieval requirements.
- [x] Hardened PDF import cleanup with a guaranteed busy-state reset.
- [x] Hardened OCR resource cleanup when worker initialization or page processing fails.
- [ ] Re-run CI on the latest completion-branch head.
- [ ] Perform the manual browser smoke-test with representative safe sample PDFs.
- [ ] Owner review and approval before merging or publishing.

## 4. Delivery sequence

### Gate 0 — Baseline and regression protection

- [ ] Record the current feature-branch commit and PR state.
- [ ] Run dependency installation from the lockfile.
- [ ] Run TypeScript type-check.
- [ ] Run all unit tests.
- [ ] Run the production build.
- [ ] Test upload, extraction, OCR fallback, document persistence, dataset creation, profiling, and exports with safe sample PDFs.
- [ ] Record browser/device, PDF size/page count, timings, failures, and console errors.
- [ ] Confirm that existing user data is not silently deleted or migrated destructively.

**Exit criteria:** all existing automated checks pass and the critical browser workflow has a repeatable manual test record.

### Gate 1 — Document extraction reliability

- [ ] Add labelled fixtures for text PDFs, scanned PDFs, mixed PDFs, rotated pages, multi-column pages, tables, and malformed files.
- [ ] Separate page extraction states: pending, text extracted, OCR required, OCR complete, failed, and manually reviewed.
- [ ] Make OCR language selection explicit; do not claim Hindi support until Hindi language data and fixtures are included and tested.
- [ ] Add cancellation, progress reporting, retry, and actionable per-page errors.
- [ ] Benchmark table extraction against labelled expected rows and cells.
- [ ] Add a review/edit step before extracted table data becomes an analytical dataset.
- [ ] Preserve document ID, page number, bounding box (when available), and extraction method.

**Exit criteria:** extraction quality is measured on a disclosed fixture set; unsupported layouts are visibly flagged rather than silently accepted.

### Gate 2 — Dataset engineering

- [ ] Add a dataset preview with editable column names and inferred types.
- [ ] Add explicit schema mapping and type conversion review.
- [ ] Show missingness, duplicates, invalid values, and parse failures before cleaning.
- [ ] Make every cleaning operation previewable and reversible.
- [ ] Preserve raw values alongside normalized values when feasible.
- [ ] Add dataset versioning and a transformation log.
- [ ] Test CSV/XLSX round trips, empty datasets, Unicode, dates, currency, percentages, and large exports.

**Exit criteria:** users can inspect, approve, undo, and export transformations without losing source lineage.

### Gate 3 — Evidence-grounded document Q&A

- [ ] Implement a backend API before integrating a hosted LLM.
- [ ] Store provider credentials only in backend secret management.
- [ ] Build page-aware chunking and permission-scoped retrieval.
- [ ] Return citations with document name, page number, and a source excerpt.
- [ ] Verify that each citation actually supports the associated claim.
- [ ] Add abstention for insufficient evidence and conflict reporting for inconsistent sources.
- [ ] Defend against prompt injection in PDF content and retrieved passages.
- [ ] Add request limits, timeout handling, cost tracking, and safe error messages.

**Exit criteria:** a test set of answerable, unanswerable, and adversarial questions passes citation and abstention checks. No fabricated answer is treated as acceptable.

### Gate 4 — Analytics and reporting

- [ ] Keep calculations deterministic and reproducible.
- [ ] Display data scope, filters, units, denominators, and time periods for every KPI.
- [ ] Add tests for summary statistics, missing data, outliers, correlations, and time-series edge cases.
- [ ] Distinguish association from causation.
- [ ] Show chart data and methodology, not only visual output.
- [ ] Generate executive reports from saved analysis runs and cite source pages.
- [ ] Test report rendering, page breaks, tables, Unicode, and exports.

**Exit criteria:** every reported number can be traced to a dataset, calculation, and source.

### Gate 5 — Hosted SaaS and enterprise controls

- [ ] Deploy a FastAPI backend independently from the static frontend.
- [ ] Use PostgreSQL for users, workspaces, documents, datasets, analysis runs, and audit events.
- [ ] Use private object storage for source PDFs and generated files.
- [ ] Enforce workspace-level authorization on every server operation.
- [ ] Add authentication, role-based access, session controls, and account recovery.
- [ ] Add retention, deletion, export, and consent controls.
- [ ] Add rate limiting, upload validation, malware/file-type checks, and resource limits.
- [ ] Add background processing for long OCR/extraction/report jobs.
- [ ] Add structured logs, monitoring, backups, recovery tests, and cost alerts.
- [ ] Complete a security and privacy review before accepting confidential business documents.

**Exit criteria:** tenant isolation, access control, retention/deletion, backup recovery, and operational monitoring are tested—not merely documented.

## 5. Release test matrix

| Area | Minimum verification | Release blocker |
|---|---|---|
| PDF upload | Valid, invalid, oversized, multiple files | Crash, silent file loss |
| Text extraction | Page count and page text match fixture | Missing/incorrect page mapping |
| OCR | Known text fixtures and low-quality scans | Unlabelled OCR failure |
| Tables | Expected columns/rows on labelled fixtures | Silent row/column corruption |
| Dataset cleaning | Preview, undo, raw-value preservation | Destructive unreviewed mutation |
| Analytics | Known-answer calculation tests | Incorrect KPI or denominator |
| Citations | Source page supports each claim | Unsupported/fabricated citation |
| Privacy | No secrets in bundle or logs | Exposed credentials or private data |
| Accessibility | Keyboard, labels, contrast, focus | Critical workflow inaccessible |
| Responsive UI | Desktop, tablet, mobile widths | Critical controls unusable |
| Build/deploy | CI green and deployed artifact smoke-tested | Failed build or broken production |

## 6. Environment and deployment prerequisites

The current GitHub Pages frontend can serve static assets; it cannot host FastAPI, PostgreSQL, private object storage, background workers, or protected provider credentials.

Before hosted AI features can be enabled, the project owner must provision and authorize:
- A backend hosting environment.
- A database and private object storage.
- An AI provider account and API key, stored as a backend secret.
- Usage limits/budget alerts and monitoring.
- Required environment variables and production domain/CORS configuration.

Do not paste secrets into GitHub issues, commits, chat messages, frontend environment variables, or public files. Use the hosting provider's secret manager.

## 7. Release decision record

Complete this section for each release:

- Release/version:
- Feature branch and commit:
- Pull request:
- Automated checks:
- Manual test fixture set:
- Known limitations:
- Security/privacy review:
- Deployment target:
- Rollback plan:
- Owner approval to merge:
- Owner approval to publish:

A release is not complete until the deployed build has been smoke-tested and the known limitations are recorded.
