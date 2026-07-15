# Runestone Public Documentation

Runestone is a local-first detection workflow assistant for blue teams and detection engineers. It helps turn security evidence into explainable ATT&CK mappings, defensive context, and detection validation cards.

This public documentation packet is intentionally concise. It shows the project value, architecture shape, and local demo workflow without publishing the full rebuild packet, private roadmap, detailed rule catalog, prompt strategy, or enterprise deployment plan.

Maintainer: [@hcbomb](https://github.com/hcbomb)

## Architecture

```mermaid
flowchart LR
  Evidence["Synthetic or local security evidence"]
  UI["Runestone UI"]
  API["Local API"]
  Parser["Normalize evidence"]
  Rules["Detection rules"]
  Findings["Mapped findings"]
  Cards["Validation cards"]
  Decision["Analyst decision"]
  Export["Export or history"]

  Evidence --> UI
  UI --> API
  API --> Parser
  Parser --> Rules
  Rules --> Findings
  Findings --> Cards
  Cards --> Decision
  Decision --> Export
```

## Public Docs

| Document | Purpose |
|---|---|
| [Quickstart](quickstart.md) | Run the local demo and submit a synthetic sample. |
| [Architecture Overview](architecture-overview.md) | Understand the major components and data boundaries. |
| [API Overview](api-overview.md) | See the public HTTP surface at a high level. |
| [Detection Validation Overview](detection-validation-overview.md) | Understand validation cards and analyst decisions. |
| [Sample Workflow](sample-workflow.md) | Walk through the intended analyst experience. |
| [Screenshots](screenshots.md) | View a public-safe working session from import through validation. |
| [System Impact](system-impact.md) | Understand the local footprint, stored data, and BOTS data posture. |
| [Security and Privacy](security-privacy.md) | Learn the local-first and untrusted-input posture. |
| [Security and Quality Checks](security-checks.md) | Understand the public CI, audit, SBOM, and review baseline. |
| [Known Limitations](known-limitations.md) | Understand current POC boundaries. |

## What Is Not Published Here

- Full PRD and TRD.
- Full rebuild packet.
- Detailed backlog, roadmap, and prioritization model.
- Detailed rule catalog and detection pivots.
- Prompt specification and model evaluation plan.
- Detailed threat model and enterprise architecture.
- Legacy project review and archive notes.

## Public Positioning

Runestone is not a SIEM replacement. It is a detection engineering workspace that helps analysts move from evidence to mapped behavior and then to a practical validation plan.
