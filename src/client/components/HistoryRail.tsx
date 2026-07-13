import { Clock, RefreshCw } from "lucide-react";
import type { AnalysisSummary } from "../../shared/types.js";

type HistoryRailProps = {
  analyses: AnalysisSummary[];
  selectedId?: string;
  onSelect: (id: string) => void;
  onRefresh: () => void;
};

export function HistoryRail({ analyses, selectedId, onSelect, onRefresh }: HistoryRailProps) {
  return (
    <aside className="history-rail" aria-label="Analysis history">
      <div className="rail-header">
        <div>
          <h2>History</h2>
          <p>{analyses.length} recent runs</p>
        </div>
        <button className="icon-button" onClick={onRefresh} title="Refresh history" type="button">
          <RefreshCw size={16} aria-hidden="true" />
        </button>
      </div>

      <div className="history-list">
        {analyses.length === 0 ? (
          <div className="empty-state">
            <Clock size={18} aria-hidden="true" />
            <span>No analyses yet</span>
          </div>
        ) : (
          analyses.map((analysis) => (
            <button
              className={analysis.id === selectedId ? "history-item selected" : "history-item"}
              key={analysis.id}
              onClick={() => onSelect(analysis.id)}
              type="button"
            >
              <span className="history-title">{analysis.title}</span>
              <span className="history-meta">
                {analysis.findingCount} findings - risk {analysis.riskScore}
              </span>
              <span className="technique-pills">
                {analysis.topTechniqueIds.map((id) => (
                  <span key={id}>{id}</span>
                ))}
              </span>
            </button>
          ))
        )}
      </div>
    </aside>
  );
}
