# Detection Validation Overview

Runestone's most important workflow is detection validation.

Mapping evidence to ATT&CK is useful, but detection engineers need the next step: a practical way to decide whether a detection idea is useful, testable, and worth improving.

## Validation Cards

For each mapped finding, Runestone should produce a validation card.

| Field | Purpose |
|---|---|
| Technique | The mapped ATT&CK behavior. |
| Detection hypothesis | What the detection should catch. |
| Observed evidence | Why this card exists. |
| Required telemetry | Logs or fields needed to validate the behavior. |
| Candidate logic | A starting point for query or rule logic. |
| True-positive guidance | What convincing behavior should look like. |
| False-positive guidance | Common benign activity to consider. |
| Defensive context | Relevant defensive ideas or controls. |
| Analyst decision | Accept, reject, needs data, or backlog. |

## Analyst Decisions

Validation cards should support four simple states:

| Decision | Meaning |
|---|---|
| Accept | The finding is useful and supported by evidence. |
| Reject | The finding is not useful or is unsupported. |
| Needs data | More telemetry or context is required. |
| Backlog | The idea is worth turning into future detection work. |

## Safety Boundary

Runestone should recommend validation paths, not silently execute validation tests. Any potentially disruptive validation activity should remain human-controlled.

## Public Example

```text
Finding: Suspicious command interpreter behavior
Hypothesis: Detect command shell activity from unusual parent processes.
Required telemetry: Process creation logs with user, host, parent process, command line.
Decision: Needs data
Reason: The sample has process name but lacks parent process and command line.
```

The full private workflow includes richer validation design, backlog mechanics, and evaluation planning.
