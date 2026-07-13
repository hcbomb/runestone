# Security And Privacy

Runestone is local-first by default.

## Public Security Posture

- The API binds to localhost by default.
- Evidence is treated as untrusted input.
- Evidence should be rendered as text, not executable content.
- No cloud LLM calls are enabled by default.
- Ollama summary enrichment is optional and local.
- Webhook tokens can be configured for local Splunk-style testing.

## Data Handling

Security evidence can contain sensitive hostnames, usernames, IP addresses, command lines, file paths, and incident details.

Public demos should use synthetic data only.

## Reporting Security Issues

If this project is published publicly, add a `SECURITY.md` file with:

- Supported versions.
- Reporting contact.
- Expected response time.
- Disclosure guidance.

## Public Boundary

The public repository should not include:

- Real SIEM exports.
- Internal detection logic not intended for release.
- Full private roadmap or prioritization notes.
- Private threat model details.
- Enterprise deployment assumptions.
