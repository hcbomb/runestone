# API Overview

The local API is intentionally small for the POC.

## Public Endpoint Summary

```http
GET  /api/health
GET  /api/knowledge
GET  /api/analyses
GET  /api/analyses/:id
GET  /api/analyses/:id/navigator-layer
POST /api/analyze
POST /api/webhooks/splunk
```

## Manual Analysis

```http
POST /api/analyze
content-type: application/json
```

Example shape:

```json
{
  "source": "manual",
  "title": "Synthetic sample",
  "raw": "[{\"host\":\"workstation-1\",\"user\":\"demo.user\",\"process_name\":\"example.exe\"}]",
  "useLlm": false
}
```

## Webhook Analysis

```http
POST /api/webhooks/splunk
content-type: application/json
x-runestone-token: <optional-local-token>
```

The legacy `x-detection-mapper-token` header is also accepted for compatibility.

Accepted public example shapes:

```json
{ "search_name": "Synthetic Search", "result": { "host": "workstation-1" } }
```

```json
{ "search_name": "Synthetic Search", "results": [{ "host": "workstation-1" }] }
```

## Notes

- Public examples are synthetic.
- API shape may evolve while the project is in POC status.
- Detailed internal contracts and enterprise integration guidance are kept in the private documentation set.
