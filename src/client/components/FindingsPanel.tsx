import { Download, FileSearch, Lightbulb, Network } from "lucide-react";
import { useState } from "react";
import type { AnalysisResult, AttackTechnique, D3FendTechnique } from "../../shared/types.js";

type ValidationDecision = "unreviewed" | "accept" | "reject" | "needs-data" | "backlog";

type FindingsPanelProps = {
  analysis?: AnalysisResult;
  selectedTechniqueId?: string;
  techniques: AttackTechnique[];
  d3fend: D3FendTechnique[];
  onDownloadLayer: () => Promise<void>;
};

export function FindingsPanel({ analysis, selectedTechniqueId, techniques, d3fend, onDownloadLayer }: FindingsPanelProps) {
  const [decisions, setDecisions] = useState<Record<string, ValidationDecision>>({});

  if (!analysis) {
    return (
      <section className="findings-panel empty-workspace">
        <FileSearch size={22} aria-hidden="true" />
        <h2>Ready for evidence</h2>
        <p>Run the sample or paste Splunk results to populate ATT&CK mappings, detection ideas, and D3FEND coverage.</p>
      </section>
    );
  }

  const selectedFinding = analysis.findings.find((finding) => finding.techniqueId === selectedTechniqueId);
  const selectedTechnique = techniques.find((technique) => technique.id === selectedTechniqueId);

  return (
    <section className="findings-panel" aria-label="Analysis findings">
      <div className="analysis-summary">
        <div>
          <h2>{analysis.title}</h2>
          <p>{analysis.summary}</p>
        </div>
        <button className="secondary icon-label" onClick={onDownloadLayer} title="Download ATT&CK Navigator layer" type="button">
          <Download size={16} aria-hidden="true" />
          Layer
        </button>
      </div>

      <div className="metric-row">
        <Metric label="Risk" value={analysis.riskScore} />
        <Metric label="Events" value={analysis.eventCount} />
        <Metric label="Findings" value={analysis.findings.length} />
        <Metric label="D3FEND" value={analysis.d3fendCoverage.length} />
      </div>

      {selectedTechnique && !selectedFinding ? (
        <div className="reference-panel">
          <h3>
            {selectedTechnique.id} {selectedTechnique.name}
          </h3>
          <p>{selectedTechnique.description}</p>
          <div className="pill-row">
            {selectedTechnique.dataSources.map((source) => (
              <span key={source}>{source}</span>
            ))}
          </div>
        </div>
      ) : null}

      <div className="finding-list">
        {analysis.findings.length === 0 ? (
          <div className="empty-state">No seeded mappings yet.</div>
        ) : (
          analysis.findings.map((finding) => (
            <article className={finding.techniqueId === selectedTechniqueId ? "finding-card selected" : "finding-card"} key={finding.techniqueId}>
              <div className="finding-topline">
                <div>
                  <span className={`severity ${finding.severity}`}>{finding.severity}</span>
                  <h3>
                    {finding.techniqueId} {finding.techniqueName}
                  </h3>
                </div>
                <strong>{Math.round(finding.confidence * 100)}%</strong>
              </div>
              <p>{finding.rationale}</p>

              <div className="evidence-list">
                {finding.evidence.map((evidence, index) => (
                  <code key={`${finding.techniqueId}-evidence-${index}`}>{evidence}</code>
                ))}
              </div>

              <div className="subsection">
                <h4>
                  <Lightbulb size={14} aria-hidden="true" />
                  Detection ideas
                </h4>
                {finding.detectionIdeas.map((idea) => (
                  <p key={idea}>{idea}</p>
                ))}
              </div>

              <div className="subsection">
                <h4>
                  <Network size={14} aria-hidden="true" />
                  Splunk pivots
                </h4>
                {finding.splunkSearches.map((search) => (
                  <code key={search}>{search}</code>
                ))}
              </div>

              <div className="pill-row">
                {finding.d3fendIds.map((id) => {
                  const defensiveTechnique = d3fend.find((item) => item.id === id);
                  return <span key={id}>{defensiveTechnique ? `${id} ${defensiveTechnique.name}` : id}</span>;
                })}
              </div>

              <ValidationCard
                decision={decisions[finding.techniqueId] ?? "unreviewed"}
                finding={finding}
                onDecision={(decision) =>
                  setDecisions((current) => ({
                    ...current,
                    [finding.techniqueId]: decision
                  }))
                }
              />
            </article>
          ))
        )}
      </div>
    </section>
  );
}

function ValidationCard({
  finding,
  decision,
  onDecision
}: {
  finding: AnalysisResult["findings"][number];
  decision: ValidationDecision;
  onDecision: (decision: ValidationDecision) => void;
}) {
  const candidateLogic = finding.splunkSearches[0] ?? finding.detectionIdeas[0] ?? "Create a focused query around the observed evidence and required telemetry.";

  return (
    <div className="validation-card">
      <div className="validation-heading">
        <div>
          <h4>Validation card</h4>
          <p>Decide whether this mapping is ready to use, needs more telemetry, or belongs in the detection backlog.</p>
        </div>
        <span className={`decision-badge ${decision}`}>{decisionLabel(decision)}</span>
      </div>

      <dl className="validation-grid">
        <div>
          <dt>Hypothesis</dt>
          <dd>Detect {finding.techniqueName.toLowerCase()} behavior when similar evidence appears in local telemetry.</dd>
        </div>
        <div>
          <dt>Required telemetry</dt>
          <dd>{finding.dataSources.join(", ") || "Source event data with user, host, and timestamp context."}</dd>
        </div>
        <div>
          <dt>Candidate logic</dt>
          <dd>
            <code>{candidateLogic}</code>
          </dd>
        </div>
        <div>
          <dt>Expected true positive</dt>
          <dd>Evidence repeats with matching behavior, relevant user/host context, and a plausible adversary sequence.</dd>
        </div>
        <div>
          <dt>Expected false positive</dt>
          <dd>Approved administration, lab activity, vulnerability scanning, or noisy baseline behavior explains the event.</dd>
        </div>
      </dl>

      <div className="decision-row" aria-label={`Validation decision for ${finding.techniqueId}`}>
        {(["accept", "reject", "needs-data", "backlog"] as ValidationDecision[]).map((nextDecision) => (
          <button
            className={decision === nextDecision ? "decision-button selected" : "decision-button"}
            key={`${finding.techniqueId}-${nextDecision}`}
            onClick={() => onDecision(nextDecision)}
            type="button"
          >
            {decisionLabel(nextDecision)}
          </button>
        ))}
      </div>
    </div>
  );
}

function decisionLabel(decision: ValidationDecision): string {
  switch (decision) {
    case "accept":
      return "Accept";
    case "reject":
      return "Reject";
    case "needs-data":
      return "Needs data";
    case "backlog":
      return "Backlog";
    case "unreviewed":
      return "Unreviewed";
  }
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="metric">
      <span>{label}</span>
      <strong>{value}</strong>
    </div>
  );
}
