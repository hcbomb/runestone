# Sample Workflow

This is the public demo workflow for Runestone.

## 1. Import Evidence

An analyst pastes synthetic Splunk-style JSON, JSONL, CSV, or raw lines into the local UI.

## 2. Map Behavior

Runestone normalizes the evidence and maps relevant signals to ATT&CK-style findings.

Each finding should include:

- Technique ID and name.
- Confidence and severity.
- Evidence snippets.
- Rationale.
- Defensive context.

## 3. Review Validation Cards

Each mapped finding creates a validation card with:

- Detection hypothesis.
- Required telemetry.
- Candidate logic.
- True-positive guidance.
- False-positive guidance.
- Analyst decision state.

## 4. Decide

The analyst marks each card:

- Accept.
- Reject.
- Needs data.
- Backlog.

## 5. Export

The analyst can export a Navigator-style layer or use the local analysis history for follow-up.

## Screenshots

See [Screenshots](screenshots.md) for a captured public-safe working session.

## Public Demo Data

Public demos should use synthetic or intentionally safe sample data only. Do not publish real customer, employer, incident, SIEM, or endpoint evidence.
