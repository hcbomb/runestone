import { Crosshair, Shield } from "lucide-react";
import type { AnalysisResult, AttackTechnique, AttackTactic, TechniqueFinding } from "../../shared/types.js";

type AttackMatrixProps = {
  tactics: AttackTactic[];
  techniques: AttackTechnique[];
  analysis?: AnalysisResult;
  selectedTechniqueId?: string;
  onSelectTechnique: (id: string) => void;
};

export function AttackMatrix({ tactics, techniques, analysis, selectedTechniqueId, onSelectTechnique }: AttackMatrixProps) {
  const findingByTechnique = new Map((analysis?.findings ?? []).map((finding) => [finding.techniqueId, finding]));
  const orderedTactics = [...tactics].sort((left, right) => left.order - right.order);

  return (
    <section className="matrix-panel" aria-label="ATT&CK matrix">
      <div className="section-heading">
        <div>
          <h2>ATT&CK Enterprise Matrix</h2>
          <p>Seeded techniques light up when Splunk evidence maps to an attack behavior.</p>
        </div>
        <div className="matrix-legend">
          <span>
            <Crosshair size={14} aria-hidden="true" />
            mapped
          </span>
          <span>
            <Shield size={14} aria-hidden="true" />
            D3FEND linked
          </span>
        </div>
      </div>

      <div className="matrix-scroll">
        <div className="matrix-grid" style={{ gridTemplateColumns: `repeat(${orderedTactics.length}, minmax(150px, 1fr))` }}>
          {orderedTactics.map((tactic) => {
            const tacticTechniques = techniquesForTactic(techniques, tactic.id);
            return (
              <div className="tactic-column" key={tactic.id}>
                <div className="tactic-header">
                  <strong>{tactic.name}</strong>
                  <span>{tacticTechniques.length}</span>
                </div>
                <div className="technique-stack">
                  {tacticTechniques.map((technique) => {
                    const finding = findingByTechnique.get(technique.id);
                    return (
                      <TechniqueTile
                        finding={finding}
                        key={`${tactic.id}-${technique.id}`}
                        onSelect={() => onSelectTechnique(technique.id)}
                        selected={selectedTechniqueId === technique.id}
                        technique={technique}
                      />
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function TechniqueTile({
  technique,
  finding,
  selected,
  onSelect
}: {
  technique: AttackTechnique;
  finding?: TechniqueFinding;
  selected: boolean;
  onSelect: () => void;
}) {
  const score = finding ? Math.round(finding.confidence * 100) : 0;
  const className = ["technique-tile", finding ? `mapped ${finding.severity}` : "", selected ? "selected" : ""].filter(Boolean).join(" ");

  return (
    <button className={className} onClick={onSelect} title={`${technique.id} ${technique.name}`} type="button">
      <span className="technique-id">{technique.id}</span>
      <span className="technique-name">{technique.name}</span>
      {finding ? (
        <span className="tile-footer">
          <span>{score}%</span>
          <span>{finding.severity}</span>
        </span>
      ) : (
        <span className="tile-footer muted">
          <span>{technique.d3fendIds.length} D3</span>
        </span>
      )}
    </button>
  );
}

function techniquesForTactic(techniques: AttackTechnique[], tacticId: string): AttackTechnique[] {
  return techniques
    .filter((technique) => technique.tacticIds.includes(tacticId))
    .sort((left, right) => left.id.localeCompare(right.id));
}
