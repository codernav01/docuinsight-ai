# Development roadmap

## Milestone 1 — Reliable PDF workspace

- Validate PDFs and support multi-file selection.
- Extract page text and preserve page numbers.
- Detect likely scanned pages without mislabelling them as successfully OCR'd.
- Persist document metadata and extracted text locally.
- Add error states, retries, and safe deletion.

## Milestone 2 — From pages to datasets

- Extract tables where structure can be reliably recovered.
- Let the user map source columns to a dataset schema.
- Normalize date, currency, percentage, quantity, and unit fields.
- Flag ambiguous values for human review.
- Preserve source file, page, table, and row references.
- Export validated data to CSV and XLSX.

## Milestone 3 — Analytics

- Data dictionary and schema summary.
- Missingness, duplicates, invalid types, and outlier checks.
- Descriptive statistics, distributions, trends, and group comparisons.
- Appropriate inferential statistics with assumptions and caveats.
- Charts and downloadable analytical summaries.

## Milestone 4 — Business intelligence

- Industry-specific metric definitions and validation rules.
- Evidence-backed findings, risks, and opportunities.
- Recommendations connected to supporting evidence.
- Executive report export.
- Demo workspaces and reproducibility tests.

## Release discipline

A feature is not complete merely because a screen exists. Each milestone must include working behaviour, tests or reproducible manual checks, documented limitations, and a successful production build.
