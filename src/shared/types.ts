export type SourceKind = "manual" | "splunk" | "webhook" | "sample";

export type Severity = "low" | "medium" | "high" | "critical";

export type AttackTactic = {
  id: string;
  name: string;
  shortName: string;
  description: string;
  order: number;
};

export type AttackTechnique = {
  id: string;
  name: string;
  tacticIds: string[];
  description: string;
  dataSources: string[];
  d3fendIds: string[];
};

export type D3FendTechnique = {
  id: string;
  name: string;
  category: "model" | "harden" | "detect" | "isolate" | "deceive" | "evict" | "restore";
  description: string;
  url: string;
};

export type SecurityEvent = Record<string, unknown>;

export type AnalysisInput = {
  source: SourceKind;
  title?: string;
  query?: string;
  notes?: string;
  raw?: string;
  events?: SecurityEvent[];
  model?: string;
  useLlm?: boolean;
};

export type TechniqueFinding = {
  techniqueId: string;
  techniqueName: string;
  tacticIds: string[];
  confidence: number;
  severity: Severity;
  evidence: string[];
  eventIndexes: number[];
  rationale: string;
  dataSources: string[];
  d3fendIds: string[];
  detectionIdeas: string[];
  splunkSearches: string[];
};

export type D3FendCoverage = {
  techniqueId: string;
  name: string;
  category: D3FendTechnique["category"];
  mappedAttackIds: string[];
  rationale: string;
};

export type LlmTrace = {
  enabled: boolean;
  provider: "ollama" | "none";
  model?: string;
  status: "skipped" | "used" | "unavailable" | "invalid-response";
  notes?: string;
};

export type AnalysisResult = {
  id: string;
  createdAt: string;
  title: string;
  source: SourceKind;
  query?: string;
  notes?: string;
  eventCount: number;
  riskScore: number;
  summary: string;
  findings: TechniqueFinding[];
  d3fendCoverage: D3FendCoverage[];
  rawSample: SecurityEvent[];
  llm: LlmTrace;
};

export type AnalysisSummary = Pick<
  AnalysisResult,
  "id" | "createdAt" | "title" | "source" | "eventCount" | "riskScore" | "summary"
> & {
  findingCount: number;
  topTechniqueIds: string[];
};

export type KnowledgeBase = {
  tactics: AttackTactic[];
  techniques: AttackTechnique[];
  d3fend: D3FendTechnique[];
};

export type NavigatorLayer = {
  name: string;
  versions: {
    navigator: string;
    layer: string;
  };
  domain: "enterprise-attack";
  description: string;
  filters: {
    platforms: string[];
  };
  sorting: number;
  layout: {
    layout: "side";
    aggregateFunction: "average";
    showID: boolean;
    showName: boolean;
    showAggregateScores: boolean;
  };
  techniques: Array<{
    techniqueID: string;
    score: number;
    color: string;
    comment: string;
    enabled: boolean;
    metadata: Array<{ name: string; value: string }>;
  }>;
  gradient: {
    colors: string[];
    minValue: number;
    maxValue: number;
  };
  legendItems: Array<{ label: string; color: string }>;
};
