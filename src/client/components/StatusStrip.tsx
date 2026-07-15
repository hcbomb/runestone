import { Brain, Database, Server, ShieldCheck } from "lucide-react";
import type { HealthResponse } from "../lib/api.js";

type StatusStripProps = {
  health?: HealthResponse;
};

export function StatusStrip({ health }: StatusStripProps) {
  return (
    <section className="status-strip" aria-label="System status">
      <div className="status-item">
        <Server size={16} aria-hidden="true" />
        <span>API</span>
        <strong>{health?.ok ? "online" : "checking"}</strong>
      </div>
      <div className="status-item">
        <Brain size={16} aria-hidden="true" />
        <span>Ollama</span>
        <strong className={health?.ollama.available ? "ok" : "warn"}>{health?.ollama.available ? health.ollama.model : "offline"}</strong>
      </div>
      <div className="status-item wide">
        <Database size={16} aria-hidden="true" />
        <span>Store</span>
        <strong>{displayDatabasePath(health?.databasePath)}</strong>
      </div>
      <div className="status-item">
        <ShieldCheck size={16} aria-hidden="true" />
        <span>Knowledge</span>
        <strong>ATT&CK + D3FEND</strong>
      </div>
    </section>
  );
}

function displayDatabasePath(databasePath?: string) {
  if (!databasePath) {
    return "sqlite";
  }

  const normalized = databasePath.replaceAll("\\", "/");
  const dataPathStart = normalized.lastIndexOf("/data/");
  if (dataPathStart >= 0) {
    return normalized.slice(dataPathStart + 1);
  }

  return normalized.split("/").slice(-2).join("/");
}
