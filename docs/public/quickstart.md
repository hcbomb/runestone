# Quickstart

## Prerequisites

- Node.js 22.5 or newer.
- npm.
- Optional: Ollama for local summary enrichment.

## Run Locally

```bash
nvm use
npm install
cp .env.example .env
npm run dev
```

Open the local web URL printed by Vite, usually:

```text
http://127.0.0.1:5173
```

The API defaults to:

```text
http://127.0.0.1:8787
```

## Try A Sample

Use the included synthetic sample payload from the UI, or post a local analysis request:

```bash
curl -s http://127.0.0.1:8787/api/analyze \
  -H 'content-type: application/json' \
  -d @samples/public-synthetic-evidence.json
```

## Optional Ollama

Runestone works without an LLM. Deterministic mapping runs first. Ollama is only used for optional local summary enrichment when enabled.

```bash
ollama pull llama3.1:8b
ollama serve
```

Set model configuration in `.env`:

```bash
OLLAMA_BASE_URL=http://127.0.0.1:11434
OLLAMA_MODEL=llama3.1:8b
```

## Local-First Defaults

- Browser UI: `127.0.0.1:5173`
- API: `127.0.0.1:8787`
- SQLite database: local `data/` directory
- Ollama: optional `127.0.0.1:11434`
