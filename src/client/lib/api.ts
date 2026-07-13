import type { AnalysisInput, AnalysisResult, AnalysisSummary, KnowledgeBase } from "../../shared/types.js";

export type HealthResponse = {
  ok: boolean;
  service: string;
  databasePath: string;
  ollama: {
    available: boolean;
    baseUrl: string;
    model: string;
    models: string[];
    error?: string;
  };
};

export async function getHealth(): Promise<HealthResponse> {
  return apiFetch<HealthResponse>("/api/health");
}

export async function getKnowledge(): Promise<KnowledgeBase> {
  return apiFetch<KnowledgeBase>("/api/knowledge");
}

export async function listAnalyses(): Promise<AnalysisSummary[]> {
  const body = await apiFetch<{ analyses: AnalysisSummary[] }>("/api/analyses");
  return body.analyses;
}

export async function getAnalysis(id: string): Promise<AnalysisResult> {
  return apiFetch<AnalysisResult>(`/api/analyses/${id}`);
}

export async function analyze(input: AnalysisInput): Promise<AnalysisResult> {
  return apiFetch<AnalysisResult>("/api/analyze", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(input)
  });
}

export async function downloadNavigatorLayer(analysis: AnalysisResult): Promise<void> {
  const response = await fetch(`/api/analyses/${analysis.id}/navigator-layer`);
  if (!response.ok) {
    throw new Error(`Navigator export failed: HTTP ${response.status}`);
  }

  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${analysis.title.toLowerCase().replace(/[^a-z0-9]+/g, "-") || "analysis"}-attack-layer.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

async function apiFetch<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, init);
  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.error ?? `Request failed: HTTP ${response.status}`);
  }

  return (await response.json()) as T;
}
