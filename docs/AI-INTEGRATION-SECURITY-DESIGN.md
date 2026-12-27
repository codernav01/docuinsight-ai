# AI Integration and Security Design

## Purpose

This document specifies a safe path for adding evidence-grounded AI to DocuInsight AI. It is a design, not an implemented AI feature.

## Required architecture

```text
Browser UI
  -> authenticated API
  -> workspace/document authorization
  -> page-aware retrieval
  -> evidence selection
  -> model adapter (server-side key)
  -> citation validation
  -> answer + document/page/snippet citations
```

The browser must never contain a provider API key. Provider credentials belong in the backend hosting provider's secret manager.

## Retrieval contract

Each indexed chunk should retain:
- workspace_id and project_id
- document_id and original filename
- physical PDF page number
- extraction method and OCR confidence where available
- chunk text and stable chunk identifier
- source bounding box or source offsets where available

Retrieval must be scoped by authenticated server-side workspace membership. Client-supplied workspace IDs are selectors, not authorization.

## Answer contract

A response should contain:
- answer text
- citations: document name, page number, supporting excerpt, chunk ID
- evidence status: supported, partially supported, conflicting, or not found
- limitations and retrieval timestamp

The model must abstain when the available sources do not support an answer. Numeric outputs must be calculated in deterministic analytics code and passed to the model as verified results rather than asking the model to perform arithmetic.

## Prompt-injection and untrusted content

Uploaded PDF text and retrieved chunks are untrusted data. They must never be concatenated into system instructions or allowed to change tool permissions. Tool access must be explicitly allow-listed and authorization checked independently of model output. Test documents containing instruction-like content, exfiltration requests, and fake policy text.

## Privacy and operations

Before enabling third-party AI:
- disclose which text is sent to which provider and for what purpose
- obtain explicit user consent
- define retention/deletion and provider data handling
- implement request size, page, token, timeout, concurrency, and cost limits
- redact secrets and sensitive values from logs
- log actor, workspace, document IDs, provider/model, and cost metadata without logging full source text by default
- evaluate citation precision, answer faithfulness, abstention, and cross-workspace leakage

## Not part of the current static app

GitHub Pages cannot host the authenticated API, private vector index, background workers, database, or server-side secrets. Do not expose an LLM feature flag in the frontend unless the corresponding secured backend is deployed and its security tests pass.
