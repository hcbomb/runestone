import { AlertTriangle, RefreshCw } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { AnalysisInput, AnalysisResult, AnalysisSummary, KnowledgeBase } from "../shared/types.js";
import { AnalysisForm } from "./components/AnalysisForm.js";
import { AttackMatrix } from "./components/AttackMatrix.js";
import { D3FendPanel } from "./components/D3FendPanel.js";
import { FindingsPanel } from "./components/FindingsPanel.js";
import { HistoryRail } from "./components/HistoryRail.js";
import { StatusStrip } from "./components/StatusStrip.js";
import { analyze, downloadNavigatorLayer, getAnalysis, getHealth, getKnowledge, listAnalyses, type HealthResponse } from "./lib/api.js";

const emptyKnowledge: KnowledgeBase = {
  tactics: [],
  techniques: [],
  d3fend: []
};

export function App() {
  const [knowledge, setKnowledge] = useState<KnowledgeBase>(emptyKnowledge);
  const [health, setHealth] = useState<HealthResponse>();
  const [analyses, setAnalyses] = useState<AnalysisSummary[]>([]);
  const [selectedAnalysis, setSelectedAnalysis] = useState<AnalysisResult>();
  const [selectedTechniqueId, setSelectedTechniqueId] = useState<string>();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    void bootstrap();
  }, []);

  const selectedTechnique = useMemo(
    () => knowledge.techniques.find((technique) => technique.id === selectedTechniqueId),
    [knowledge.techniques, selectedTechniqueId]
  );

  async function bootstrap() {
    try {
      const [nextKnowledge, nextHealth, nextAnalyses] = await Promise.all([getKnowledge(), getHealth(), listAnalyses()]);
      setKnowledge(nextKnowledge);
      setHealth(nextHealth);
      setAnalyses(nextAnalyses);
      if (nextAnalyses[0]) {
        await selectAnalysis(nextAnalyses[0].id);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Failed to load app state");
    }
  }

  async function refreshHistory() {
    const nextAnalyses = await listAnalyses();
    setAnalyses(nextAnalyses);
  }

  async function selectAnalysis(id: string) {
    const analysis = await getAnalysis(id);
    setSelectedAnalysis(analysis);
    setSelectedTechniqueId(analysis.findings[0]?.techniqueId);
  }

  async function submitAnalysis(input: AnalysisInput) {
    setLoading(true);
    setError(undefined);
    try {
      const result = await analyze(input);
      setSelectedAnalysis(result);
      setSelectedTechniqueId(result.findings[0]?.techniqueId);
      await refreshHistory();
      setHealth(await getHealth());
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Analysis failed");
    } finally {
      setLoading(false);
    }
  }

  async function exportLayer() {
    if (!selectedAnalysis) {
      return;
    }

    try {
      await downloadNavigatorLayer(selectedAnalysis);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Navigator export failed");
    }
  }

  return (
    <main className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Local blue team workflow</p>
          <h1>Runestone</h1>
        </div>
        <button className="secondary icon-label" onClick={() => void bootstrap()} title="Refresh app state" type="button">
          <RefreshCw size={16} aria-hidden="true" />
          Refresh
        </button>
      </header>

      <StatusStrip health={health} />

      {error ? (
        <div className="error-banner" role="alert">
          <AlertTriangle size={16} aria-hidden="true" />
          {error}
        </div>
      ) : null}

      <div className="workspace-grid">
        <div className="left-pane">
          <AnalysisForm loading={loading} onSubmit={submitAnalysis} />
          <HistoryRail analyses={analyses} onRefresh={() => void refreshHistory()} onSelect={(id) => void selectAnalysis(id)} selectedId={selectedAnalysis?.id} />
        </div>

        <div className="center-pane">
          <AttackMatrix
            analysis={selectedAnalysis}
            onSelectTechnique={setSelectedTechniqueId}
            selectedTechniqueId={selectedTechniqueId}
            tactics={knowledge.tactics}
            techniques={knowledge.techniques}
          />
          <D3FendPanel analysis={selectedAnalysis} d3fend={knowledge.d3fend} />
        </div>

        <div className="right-pane">
          <FindingsPanel
            analysis={selectedAnalysis}
            d3fend={knowledge.d3fend}
            onDownloadLayer={exportLayer}
            selectedTechniqueId={selectedTechniqueId}
            techniques={knowledge.techniques}
          />
          {selectedTechnique ? (
            <section className="technique-reference">
              <h2>{selectedTechnique.id}</h2>
              <strong>{selectedTechnique.name}</strong>
              <p>{selectedTechnique.description}</p>
            </section>
          ) : null}
        </div>
      </div>
    </main>
  );
}
