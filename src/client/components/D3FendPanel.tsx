import { ShieldCheck } from "lucide-react";
import type { AnalysisResult, D3FendTechnique } from "../../shared/types.js";

type D3FendPanelProps = {
  analysis?: AnalysisResult;
  d3fend: D3FendTechnique[];
};

export function D3FendPanel({ analysis, d3fend }: D3FendPanelProps) {
  const coverage = analysis?.d3fendCoverage ?? [];
  const linked = new Set(coverage.map((item) => item.techniqueId));

  return (
    <section className="d3fend-panel" aria-label="D3FEND coverage">
      <div className="section-heading compact">
        <div>
          <h2>D3FEND Coverage</h2>
          <p>Defensive techniques linked to mapped ATT&CK behaviors.</p>
        </div>
        <ShieldCheck size={18} aria-hidden="true" />
      </div>

      <div className="d3-grid">
        {d3fend.map((technique) => {
          const item = coverage.find((entry) => entry.techniqueId === technique.id);
          return (
            <a
              className={linked.has(technique.id) ? `d3-item active ${technique.category}` : `d3-item ${technique.category}`}
              href={technique.url}
              key={technique.id}
              rel="noreferrer"
              target="_blank"
            >
              <span>{technique.id}</span>
              <strong>{technique.name}</strong>
              <small>{item ? item.mappedAttackIds.join(", ") : technique.category}</small>
            </a>
          );
        })}
      </div>
    </section>
  );
}
