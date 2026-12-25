# Architecture

## Current deployment model

GitHub Pages serves a static React application. PDF parsing and persistence run in the user's browser.

```text
PDF files selected by user
        |
        v
React upload interface
        |
        v
PDF.js text extraction
        |
        +----> Page text + page numbers
        |
        v
Dexie / IndexedDB
        |
        v
Planned: table extraction and schema mapping
        |
        v
Planned: dataset validation and analytics
        |
        v
Planned: evidence-backed insights and exports
```

## Why local-first?

GitHub Pages cannot host a Python API, database server, background queue, or OCR worker. The MVP deliberately avoids pretending that a static host provides a backend. Browser APIs and local storage are used for the initial workflow.

## Planned analytical flow

1. Register source document metadata.
2. Extract text at page granularity.
3. Identify low-text pages and route them to OCR when available.
4. Detect tables and candidate records.
5. Normalize headers, dates, currencies, units, and numeric formats.
6. Validate records while retaining source document and page lineage.
7. Profile data and run suitable exploratory/statistical methods.
8. Generate findings from reproducible calculations.
9. Export datasets and reports with traceable evidence and limitations.

## Future hosted backend

A separate hosted edition may introduce FastAPI, asynchronous workers, object storage, PostgreSQL, and a Python analytics runtime. This would require a backend host and potentially paid infrastructure; it is not part of the free GitHub Pages MVP.
