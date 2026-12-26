# DocuInsight AI — Product and Engineering Specification

**Product:** AI-Powered Document Intelligence & Business Analytics Platform  
**Repository:** https://github.com/codernav01/docuinsight-ai  
**Live app:** https://codernav01.github.io/docuinsight-ai/  
**Status:** Browser-based MVP with OCR, heuristic dataset structuring, in-browser analytics, and deterministic evidence-linked insights.

## 1. Product goal

Turn unstructured business PDFs into reviewable source evidence, structured datasets, validated analysis, and executive-ready business intelligence. The platform must preserve document/page lineage and distinguish measured facts from AI-generated explanations.

Primary users: data/business analysts, finance teams, procurement and supply-chain teams, consultants, researchers, and SMEs.

## 2. Existing implementation — verified from source

| Capability | Current implementation | Status / caveat |
|---|---|---|
| React + TypeScript + Vite UI | `src/App.tsx`, Vite config | Implemented |
| Multi-PDF upload and drag/drop | Documents workspace | Implemented; 10 MB/file guardrail |
| Text PDF extraction | PDF.js, `src/services/pdf.ts` | Implemented, page-wise |
| Low-text page flagging | Text-length heuristic | Implemented; not proof of scanned content |
| OCR | Tesseract.js, `src/services/ocr.ts` | Implemented in browser for flagged pages, English model |
| Browser persistence | Dexie / IndexedDB | Implemented |
| Dataset creation | `src/services/structuring.ts` | Implemented; table detection is heuristic based on extracted line cells |
| CSV/XLSX exports | SheetJS / export service | Implemented |
| Data profiling | `src/services/analytics.ts` | Implemented; missingness, unique values, numeric summaries, duplicates |
| Python analytics | browser Python runtime service | Implemented in-browser; first run downloads runtime/packages |
| Visual dashboard | Recharts | Basic numeric field visualization implemented |
| Business findings | `src/services/insights.ts` | Deterministic observations with source references and limitations |
| Evidence-based RAG chatbot | — | Not implemented |
| Hosted FastAPI/PostgreSQL backend | — | Not implemented |
| Authentication / teams / cloud storage | — | Not implemented |
| Executive PDF report builder | — | Not yet a full report workflow |

Do not describe OCR, dataset creation, Python analytics, or basic insights as wholly missing. Do not describe heuristic table inference as reliable universal table extraction.

## 3. Product principles and non-negotiable requirements

1. Source traceability: every extracted row, table, and finding should retain document ID, original filename, physical PDF page number, extraction method, and (where available) confidence.
2. Raw vs transformed separation: never silently overwrite raw extraction. Keep raw, normalized, and user-approved dataset versions distinct.
3. Human review: ambiguous OCR/table cells must be flagged for review. User approval precedes use in high-impact reports.
4. Deterministic calculations: calculate totals, ratios, KPIs, and statistical metrics in tested code, not by asking an LLM to invent arithmetic.
5. Evidence-grounded AI: generated answers must cite document/page/snippet or dataset/row/column evidence. Return “not found” when evidence is absent.
6. Honest status: a screen is not a completed capability. A feature is complete only when behavior, tests, error states, security, and documentation are verified.
7. Privacy by design: do not send documents to third-party services without clear disclosure, consent, and a configured privacy policy. Never put API keys in frontend code.
8. Resource limits: enforce file size, page count, request size, processing time, and user quotas; show progress/cancellation wherever possible.

## 4. Target end-to-end workflow

1. Create a project/workspace and select an industry (optional).
2. Upload one or more PDFs; validate type, file size, integrity, and page count.
3. Extract text per page with PDF.js; flag likely image-only pages.
4. Run OCR on flagged pages; retain method and confidence per page.
5. Detect tables and candidate fields; retain cell-level/page-level provenance.
6. Show extraction preview and confidence/review flags.
7. User approves or edits the candidate table/schema.
8. Build a dataset; keep raw and curated versions.
9. Run data quality checks and normalization suggestions.
10. User approves transformations and records a reproducible transformation log.
11. Run deterministic analytics and create chart/dashboard views.
12. Ask evidence-grounded questions across selected documents/datasets.
13. Produce findings, risks, and recommendations linked to calculations and source evidence.
14. Export CSV/XLSX and a professional PDF executive report.
15. Persist project history, versions, and audit events where supported.

## 5. Product modules and requirements

### M01 — Document workspace
- Multi-file upload, drag/drop, PDF validation, file metadata, progress and error states.
- Project/document organization, preview, page navigation, search, delete, reprocess, download.
- Document status: queued, extracting, OCR required, processing, review required, ready, failed.
- Keep original uploaded bytes separately from extracted text; document storage quotas and retention.

### M02 — Extraction Studio
- Text extraction page-by-page; OCR for image-only/low-text pages.
- Table detection for ruled and unruled layouts; repeated headers, merged cells, multi-page tables, and rotated pages.
- Preserve bounding boxes where supported, page number, extraction method, OCR confidence, and parser warnings.
- Render extraction review: original page beside extracted table/text; allow cell correction and approval.
- Never infer OCR success from low-text detection alone.

### M03 — Dataset Builder
- Build datasets from selected docs/pages/tables.
- Schema mapping and duplicate header handling.
- Normalize dates, currency, percentages, units, decimals, locale-specific number formats.
- Support row-level validation and manual editing.
- Export CSV/XLSX; include provenance columns or a separate lineage sheet.
- Avoid silently joining incompatible periods, currencies, or units.

### M04 — Data Quality
- Missingness, duplicates, invalid types, invalid dates, range checks, outlier flags, inconsistent units/currency.
- Explicitly distinguish null, blank, zero, “not reported”, and OCR uncertainty.
- Quality metrics must state denominator and calculation.
- Suggested corrections require preview, user approval, and reversible transformation history.

### M05 — Analytics Studio
- Descriptive statistics, distribution, group-by, trend, comparison, correlation, outlier detection.
- Inferential tests only when assumptions/sample size are documented; explain limitations.
- Deterministic, versioned analysis runs with input dataset version and parameters.
- Advanced Python sandbox only with isolation, resource limits, no unrestricted filesystem/network access, and explicit user controls. Browser-side Pyodide remains an option for the static MVP.

### M06 — BI Dashboard
- KPI cards, trend/category/geographic charts, filters, drill-down, export.
- Every chart displays metric definition, unit, date range, filters, and data source version.
- Do not create misleading chart defaults or combine incompatible dimensions.

### M07 — Document Assistant (RAG)
- Chunk by page/section and preserve source metadata.
- Retrieval scoped to selected workspace/documents and user permissions.
- Responses return citations with document title, page, and supporting excerpt.
- Refuse unsupported conclusions; show no-evidence state.
- Protect against prompt injection inside uploaded documents: extracted content is data, never system instructions.
- Evaluate retrieval precision, citation correctness, answer faithfulness, and abstention.

### M08 — Industry analytics
Initial templates:
- Procurement: spend, supplier price comparison, supplier concentration, purchase trends.
- Finance: revenue/expense/profitability and ratios, with period/accounting-basis checks.
- Inventory/supply chain: inventory turnover, stock ageing, lead time, OTIF when source fields support it.
- HR: headcount and attrition only with privacy and minimum-group safeguards.
- Logistics: delivery, delay, route and transport-cost metrics.
- Market research: segment trends and competitor comparisons with source/date attribution.
Every metric needs a written definition, required fields, unit, aggregation, exclusions, and caveats.

### M09 — Business insights
- Findings generated from deterministic analysis results.
- Each finding includes metric, calculation, period, comparison basis, severity rationale, evidence links, and limitations.
- Recommendations must be phrased as hypotheses/actions for review, not guaranteed savings or outcomes.
- Separate descriptive finding, diagnostic hypothesis, forecast, and recommendation.

### M10 — Executive reporting
- Configurable cover, executive summary, scope, data sources, extraction method, data quality, metrics, visuals, findings, risks, recommendations, limitations, appendix.
- Figures must be pulled from the saved analysis run, not regenerated by the LLM.
- Include source references/page numbers and report generation timestamp.
- Exports: PDF, XLSX, CSV, chart images.

### M11 — Projects and collaboration
- Project-level document/dataset/report organization.
- Authentication, role-based access, secure sharing, audit log, deletion and retention controls.
- Multi-tenant data isolation is mandatory before a multi-user hosted release.

### M12 — Advanced intelligence
- Multi-document comparison, semantic search, auto-classification, cross-document conflicts, natural-language-to-chart/SQL, multilingual OCR, scheduled reporting.
- Release only after core extraction, lineage, permissions, and evaluation are reliable.

## 6. Recommended architecture

### Static MVP (current)
React + TypeScript + Vite on GitHub Pages; PDF.js + Tesseract.js + IndexedDB/Dexie + client-side analytics/Pyodide. This supports local browser workflows but not secure shared/cloud processing.

### Hosted production edition (proposed)
- Frontend: keep React/Vite; deploy to static hosting/CDN.
- API: Python FastAPI; schema validation with Pydantic.
- Worker: separate asynchronous document-processing worker and queue for OCR/table jobs.
- Database: PostgreSQL for users, projects, document metadata, datasets, analysis runs, and audit events.
- Object storage: private bucket for source PDFs and generated files; short-lived signed URLs.
- Search: PostgreSQL full-text/vector extension or a managed vector store, subject to evaluation.
- AI provider: server-side adapter; secrets only in backend secret manager.
- Observability: structured logs, error tracking, job metrics, latency/cost monitoring.
- Deployment: CI build/test, staging, manual production promotion, rollback.
A static GitHub Pages host cannot run FastAPI, PostgreSQL, workers, or protect secret keys.

### Logical service boundaries
- Document service: upload, metadata, retention, access checks.
- Extraction service: text/OCR/table extraction.
- Dataset service: schema, lineage, versions, transformations.
- Analytics service: deterministic calculations and saved runs.
- Retrieval/AI service: permission-filtered retrieval and cited generation.
- Reporting service: reproducible exports.
- Identity/audit service: users, roles, audit events.

## 7. Proposed data model

Core entities (UUID primary keys, UTC timestamps):
- User(id, email, auth_subject, created_at)
- Workspace(id, owner_user_id, name, plan, created_at)
- WorkspaceMember(workspace_id, user_id, role)
- Project(id, workspace_id, name, industry, description, created_at)
- Document(id, project_id, filename, mime_type, size_bytes, checksum, object_key, status, page_count, created_at)
- DocumentPage(id, document_id, page_number, extracted_text, extraction_method, confidence, status)
- ExtractionArtifact(id, document_id, page_number, artifact_type, payload_json, parser_version, review_status)
- Dataset(id, project_id, name, version, status, schema_json, created_at)
- DatasetRow(id, dataset_id, row_number, values_json, source_document_id, source_page, source_artifact_id, review_status)
- TransformationRun(id, dataset_id, input_version, operations_json, output_version, created_at, actor_id)
- AnalysisRun(id, dataset_id, dataset_version, method, parameters_json, result_json, code_version, created_at)
- Insight(id, analysis_run_id, category, title, claim, calculation_json, evidence_json, limitation, review_status)
- Report(id, project_id, analysis_run_id, file_key, report_version, created_at)
- AuditEvent(id, workspace_id, actor_id, action, resource_type, resource_id, metadata_json, created_at)

Use foreign keys, indexes on workspace/project/document/page IDs, and tenant-scope every read/write. Do not store all dataset rows only as opaque JSON if querying/filtering in SQL is required; choose normalized tables or a documented hybrid.

## 8. Initial API contract (hosted edition)

- POST /api/v1/projects — create project
- GET /api/v1/projects — list permitted projects
- POST /api/v1/projects/{project_id}/documents — upload document; returns document_id and status
- GET /api/v1/documents/{document_id} — document metadata/status
- GET /api/v1/documents/{document_id}/pages — page extraction results
- POST /api/v1/documents/{document_id}/jobs/ocr — queue OCR job for selected pages
- POST /api/v1/documents/{document_id}/jobs/tables — queue table extraction
- GET /api/v1/jobs/{job_id} — job progress/result/error
- POST /api/v1/projects/{project_id}/datasets — create dataset from reviewed artifacts
- GET /api/v1/datasets/{dataset_id}/quality — data-quality profile
- POST /api/v1/datasets/{dataset_id}/transformations — preview/apply approved transformations
- POST /api/v1/datasets/{dataset_id}/analysis-runs — run named deterministic analysis
- GET /api/v1/analysis-runs/{run_id} — saved analysis output
- POST /api/v1/projects/{project_id}/questions — grounded question answering
- POST /api/v1/projects/{project_id}/reports — generate report from saved analysis run
- GET /api/v1/reports/{report_id} — report metadata and authorized download URL

All endpoints require authorization and project-scope checks in hosted mode. Uploads need size/type validation, malware scanning where appropriate, and safe file storage.

## 9. Development phases and deliverables

### Phase 0 — Baseline and engineering safety
- Freeze current main baseline; keep all work on feature branches.
- Record current features/limitations.
- Add typecheck/build CI and lightweight automated tests.
- Establish fixtures: text PDF, scanned PDF, mixed PDF, multi-page table PDF, malformed/large PDF.
- Deliverable: reproducible baseline report and CI workflow.

### Phase 1 — Extraction reliability
- Improve OCR lifecycle, page status, confidence display, cancellation and errors.
- Improve extraction review UI.
- Add table extraction adapter and evaluation fixtures; benchmark against manually labelled tables.
- Add source coordinates and multi-page table handling where feasible.
- Deliverable: reviewed text/OCR/table artifacts with provenance.

### Phase 2 — Dataset Builder and quality
- Editable schema/column mapping and row review.
- Currency/date/unit normalization suggestions.
- Data-quality report with reversible transformation log.
- Preserve raw dataset and create approved curated version.
- Deliverable: user-approved dataset export with lineage.

### Phase 3 — Analytics and dashboards
- Add metric definitions and analysis registry.
- Implement saved, reproducible analysis runs.
- Add chart config, filters, drill-down and export.
- Deliverable: repeatable dashboard and analytical summary.

### Phase 4 — Evidence-grounded AI
- Build page-aware indexing and permission-scoped retrieval.
- Add cited Q&A, abstention, prompt-injection defence, evaluation suite.
- Connect narrative findings only to persisted calculations.
- Deliverable: evaluated document assistant and evidence-backed insight drafts.

### Phase 5 — Reporting
- Template-driven PDF executive report and Excel workbook.
- Pull only from saved datasets and analysis run IDs.
- Include assumptions, quality, provenance, and limitations.
- Deliverable: reproducible executive reporting workflow.

### Phase 6 — Hosted production
- FastAPI, Postgres, private object storage, worker queue, secrets, auth, RBAC, audit, rate limits.
- Deploy staging first; test isolation, backup/restore, deletion, monitoring, cost controls.
- Promote production only after security and operational review.
- Deliverable: secure hosted platform, distinct from static demo.

## 10. Priorities

P0: provenance, reliable extraction state, table review, dataset approval/versioning, data-quality correctness, build/test automation.  
P1: repeatable analytics, dashboard usability, evidence-grounded Q&A, executive reports.  
P2: authentication, cloud workspaces, team access, audit, enterprise security.  
P3: subscriptions, usage billing, scheduled workflows, advanced integrations.

## 11. Acceptance criteria

- Every page has a stable original page number.
- OCR results show extraction method and confidence and can be compared with the source page.
- Table extraction reports uncertain cells and never silently claims perfect accuracy.
- Every dataset row can be traced to one or more source pages.
- Raw extraction remains unchanged after cleaning.
- Every transformation is previewable, reversible, and logged.
- Numeric KPIs can be reproduced from a saved dataset version and analysis parameters.
- Every AI answer has valid citations or explicitly abstains.
- Documents from one workspace cannot be retrieved by another workspace.
- Reports use saved calculations and include limitations and source references.
- CI typecheck/build passes on each PR; automated tests cover critical data functions.
- Production deployments are manual/promoted after staging checks.

## 12. Security and privacy checklist

- No API keys, tokens, private PDF samples, or credentials in Git.
- No document content sent to third-party AI/OCR providers without disclosure and user consent.
- Private object buckets; short-lived signed URLs.
- Tenant authorization checked server-side on every resource.
- Upload limits, MIME/signature checks, malware scanning policy, rate limits.
- Prompt injection protection for document content.
- Retention/deletion and backup lifecycle defined.
- Logs must not expose full sensitive document contents.
- Dependency scanning and secret scanning enabled where available.

## 13. Release discipline

- Never commit directly to main for feature work.
- Use one branch per milestone and open a PR.
- CI green + manual acceptance review required before merge.
- Do not auto-merge; repository owner reviews every PR.
- Do not claim paid providers, OCR languages, file sizes, performance, or accuracy without tests.
- Keep the static GitHub Pages product labelled as a local-browser MVP until hosted services exist.
