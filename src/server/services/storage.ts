import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import type { AnalysisResult, AnalysisSummary } from "../../shared/types.js";

// Node ships node:sqlite in modern runtimes; @types/node can lag behind the runtime.
// @ts-ignore
import { DatabaseSync } from "node:sqlite";

type AnalysisRow = {
  id: string;
  created_at: string;
  title: string;
  source: string;
  event_count: number;
  risk_score: number;
  summary: string;
  result_json: string;
};

const dbPath = process.env.RUNESTONE_DB || process.env.DETECTION_MAPPER_DB || join(process.cwd(), "data", "runestone.sqlite");
mkdirSync(dirname(dbPath), { recursive: true });

const db = new DatabaseSync(dbPath);

db.exec(`
  CREATE TABLE IF NOT EXISTS analyses (
    id TEXT PRIMARY KEY,
    created_at TEXT NOT NULL,
    title TEXT NOT NULL,
    source TEXT NOT NULL,
    event_count INTEGER NOT NULL,
    risk_score INTEGER NOT NULL,
    summary TEXT NOT NULL,
    result_json TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_analyses_created_at ON analyses(created_at DESC);
`);

export function saveAnalysis(result: AnalysisResult): AnalysisResult {
  db.prepare(`
    INSERT OR REPLACE INTO analyses (
      id, created_at, title, source, event_count, risk_score, summary, result_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    result.id,
    result.createdAt,
    result.title,
    result.source,
    result.eventCount,
    result.riskScore,
    result.summary,
    JSON.stringify(result)
  );

  return result;
}

export function listAnalyses(): AnalysisSummary[] {
  const rows = db
    .prepare(
      "SELECT id, created_at, title, source, event_count, risk_score, summary, result_json FROM analyses ORDER BY created_at DESC LIMIT 50"
    )
    .all() as AnalysisRow[];

  return rows.map((row) => {
    const result = JSON.parse(row.result_json) as AnalysisResult;
    return {
      id: row.id,
      createdAt: row.created_at,
      title: row.title,
      source: result.source,
      eventCount: row.event_count,
      riskScore: row.risk_score,
      summary: row.summary,
      findingCount: result.findings.length,
      topTechniqueIds: result.findings.slice(0, 4).map((finding) => finding.techniqueId)
    };
  });
}

export function getAnalysis(id: string): AnalysisResult | undefined {
  const row = db.prepare("SELECT result_json FROM analyses WHERE id = ?").get(id) as { result_json: string } | undefined;
  return row ? (JSON.parse(row.result_json) as AnalysisResult) : undefined;
}

export function getDatabasePath(): string {
  return dbPath;
}
