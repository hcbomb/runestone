import type { AnalysisInput, AnalysisResult, LlmTrace } from "../../shared/types.js";

type OllamaGenerateResponse = {
  response?: string;
};

type OllamaNotes = {
  summary?: string;
  trace: LlmTrace;
};

const DEFAULT_MODEL = process.env.OLLAMA_MODEL || "llama3.1:8b";
const DEFAULT_BASE_URL = process.env.OLLAMA_BASE_URL || "http://127.0.0.1:11434";

export async function getOllamaHealth(): Promise<{ available: boolean; baseUrl: string; model: string; models: string[]; error?: string }> {
  try {
    const response = await fetch(`${DEFAULT_BASE_URL}/api/tags`, {
      signal: AbortSignal.timeout(1500)
    });

    if (!response.ok) {
      return { available: false, baseUrl: DEFAULT_BASE_URL, model: DEFAULT_MODEL, models: [], error: `HTTP ${response.status}` };
    }

    const body = (await response.json()) as { models?: Array<{ name?: string }> };
    return {
      available: true,
      baseUrl: DEFAULT_BASE_URL,
      model: DEFAULT_MODEL,
      models: body.models?.map((model) => model.name).filter(Boolean) as string[]
    };
  } catch (error) {
    return {
      available: false,
      baseUrl: DEFAULT_BASE_URL,
      model: DEFAULT_MODEL,
      models: [],
      error: error instanceof Error ? error.message : "Unknown Ollama error"
    };
  }
}

export async function callOllamaForNotes(input: AnalysisInput, provisional: AnalysisResult): Promise<OllamaNotes> {
  const model = input.model || DEFAULT_MODEL;
  const traceBase: LlmTrace = {
    enabled: true,
    provider: "ollama",
    model,
    status: "unavailable"
  };

  try {
    const response = await fetch(`${DEFAULT_BASE_URL}/api/generate`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        model,
        stream: false,
        prompt: buildAnalysisPrompt(input, provisional)
      }),
      signal: AbortSignal.timeout(45000)
    });

    if (!response.ok) {
      return {
        trace: {
          ...traceBase,
          notes: `Ollama returned HTTP ${response.status}. Rule-based mapping was kept.`
        }
      };
    }

    const body = (await response.json()) as OllamaGenerateResponse;
    const summary = extractSummary(body.response);

    return {
      summary,
      trace: {
        ...traceBase,
        status: summary ? "used" : "invalid-response",
        notes: summary ? "Ollama summary applied to rule-based mappings." : "Ollama responded, but no usable summary was found."
      }
    };
  } catch (error) {
    return {
      trace: {
        ...traceBase,
        notes: error instanceof Error ? error.message : "Ollama request failed."
      }
    };
  }
}

function buildAnalysisPrompt(input: AnalysisInput, provisional: AnalysisResult): string {
  const evidence = (input.events ?? [])
    .slice(0, 25)
    .map((event, index) => `${index + 1}. ${JSON.stringify(event)}`)
    .join("\n");

  const findings = provisional.findings
    .map((finding) => `${finding.techniqueId} ${finding.techniqueName} confidence=${finding.confidence} severity=${finding.severity}`)
    .join("\n");

  return `You are a blue team detection engineer. Review the evidence and the deterministic MITRE ATT&CK mappings.

Return only a concise analyst summary in 2-4 sentences. Do not invent technique IDs not supported by the evidence. Mention uncertainty when evidence is weak.

Title: ${input.title}
Splunk query: ${input.query ?? "n/a"}
Notes: ${input.notes ?? "n/a"}

Rule-based mappings:
${findings || "No seeded mappings."}

Evidence sample:
${evidence || input.raw || "No event evidence provided."}`;
}

function extractSummary(response: string | undefined): string | undefined {
  if (!response) {
    return undefined;
  }

  const trimmed = response.trim();
  if (!trimmed) {
    return undefined;
  }

  const jsonStart = trimmed.indexOf("{");
  if (jsonStart >= 0) {
    try {
      const parsed = JSON.parse(trimmed.slice(jsonStart)) as { summary?: unknown };
      if (typeof parsed.summary === "string") {
        return parsed.summary.trim();
      }
    } catch {
      // Plain text responses are acceptable for this optional enrichment path.
    }
  }

  return trimmed.slice(0, 800);
}
