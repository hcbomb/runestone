# System Impact

Measured on a local laptop development run on 2026-07-15.

## Local Footprint

| Area | Measured size | Notes |
|---|---:|---|
| Workspace with dependencies | 147 MB | Includes ignored runtime files and `node_modules`. |
| `node_modules` | 144 MB | Local Node/Vite/Fastify/React app stack. |
| `dist` | 284 KB | Production build output from the current POC. |
| `data` | 52 KB | Local SQLite runtime databases; ignored for public publishing. |
| `docs` | 460 KB | Public docs and screenshots; private docs are ignored. |
| `samples` | 8 KB | Public synthetic sample plus ignored local-only sample material. |
| `output` | 172 KB | Generated private PDFs; ignored for public publishing. |

## Runtime Impact

In a local dev session, Runestone uses two Node processes:

| Process | Local port | Observed RSS | Notes |
|---|---:|---:|---|
| Vite frontend | `127.0.0.1:5173` | ~61 MB | Development server for the React UI. |
| Fastify API | `127.0.0.1:8787` | ~51 MB | Local API and SQLite-backed analysis history. |
| Ollama | `127.0.0.1:11434` | Not bundled | Optional local model runtime; only used when enabled. |

Production or containerized footprints will differ from this local development snapshot.

## BOTS Data Posture

Runestone does not bundle the full Splunk BOTS or BOTSv3 dataset.

The public repository includes a small synthetic sample at `samples/public-synthetic-evidence.json` so users can run the POC without pulling external datasets or publishing real security telemetry.

Local private test work may use ignored lab extracts, but those files should not be committed. Use authorized lab data only, and keep customer, employer, incident, SIEM, and endpoint evidence out of the public repository.

## Local Storage

Runtime state is local-first:

- SQLite analysis history is written under `data/`.
- Generated private PDFs are written under `output/pdf/`.
- Public screenshots live under `docs/public/assets/screenshots/`.
- Local dependencies live under `node_modules/`.

The public `.gitignore` keeps runtime databases, dependency folders, private PDFs, and private sample material out of the public repo.
