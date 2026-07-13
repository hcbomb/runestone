# Architecture Overview

Runestone is a local-first web application for detection workflow assistance.

## Components

| Component | Role |
|---|---|
| React frontend | Evidence import, analysis review, ATT&CK-style visualization, validation cards, exports. |
| Fastify API | Local HTTP API, webhook receiver, analysis orchestration, persistence boundary. |
| Input parser | Normalizes pasted or webhook evidence into structured events. |
| Mapping engine | Maps evidence to ATT&CK-style findings with evidence and rationale. |
| Validation workflow | Turns mapped findings into validation cards and analyst decisions. |
| SQLite | Stores local analysis history. |
| Optional Ollama | Adds local summary enrichment when enabled. |

## Local Architecture

```mermaid
flowchart LR
  Analyst["Analyst"]
  Browser["React UI"]
  API["Local API"]
  Parser["Input parser"]
  Mapper["Mapping engine"]
  Validator["Validation cards"]
  DB["SQLite"]
  Ollama["Optional Ollama"]
  Export["Navigator-style export"]

  Analyst --> Browser
  Browser --> API
  API --> Parser
  Parser --> Mapper
  Mapper --> Validator
  Validator --> API
  API --> DB
  API --> Ollama
  Browser --> Export
```

## Design Principles

- Local-first by default.
- Deterministic mapping before AI.
- Analyst-controlled validation decisions.
- Evidence is treated as untrusted input.
- Public examples use synthetic data.

Detailed enterprise architecture, internal tradeoffs, and private roadmap material are intentionally not included in the public documentation.
