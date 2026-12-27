# Release Notes

## Current development candidate

The platform foundation branch currently includes:
- verified product capability documentation
- OCR quality summary and review signals
- conservative non-destructive dataset cleaning
- initial unit tests for profiling, structuring, cleaning, and OCR quality
- CI for typecheck, tests, and production build

The completion branch adds release and smoke-test guidance plus a security design for a future evidence-grounded AI backend.

## Known limitations

- OCR language currently configured as English.
- Table inference is heuristic, not a universal table parser.
- Browser-local persistence is tied to the current browser profile.
- Python analytics run in-browser and may require a runtime/package download.
- No production AI chatbot, RAG service, hosted backend, authentication, shared workspace, or executive PDF report workflow is enabled.
