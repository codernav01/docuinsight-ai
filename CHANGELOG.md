# Changelog

## Unreleased — platform foundation
- Added a complete product and engineering specification reflecting the actual codebase.
- Documented current OCR, client-side analytics, dataset structuring, exports, and deterministic insights accurately.
- Added a CI workflow for dependency installation, TypeScript validation, and production builds.
- Preserved main and existing feature branches; completion work is isolated on a dedicated branch.
- Added manual browser smoke-test and release criteria.
- Added a security design for a future evidence-grounded AI backend.
- Hardened PDF import cleanup so the busy state resets after unexpected failures.
- Hardened OCR worker/PDF cleanup for initialization and per-page failures.
