import { randomUUID } from "node:crypto";
import { attackTechniques, d3fendById, techniqueById } from "../../shared/knowledge.js";
import type {
  AnalysisInput,
  AnalysisResult,
  D3FendCoverage,
  LlmTrace,
  SecurityEvent,
  Severity,
  TechniqueFinding
} from "../../shared/types.js";
import { normalizeAnalysisInput } from "./inputParser.js";
import { callOllamaForNotes } from "./ollama.js";
import { mappingRules, type MappingRule } from "./rules.js";

type FindingAccumulator = {
  rule: MappingRule;
  evidence: Set<string>;
  eventIndexes: Set<number>;
  confidence: number;
  severity: Severity;
};

const severityRank: Record<Severity, number> = {
  low: 1,
  medium: 2,
  high: 3,
  critical: 4
};

export async function analyzeEvidence(input: AnalysisInput): Promise<AnalysisResult> {
  const normalized = normalizeAnalysisInput(input);
  const events = normalized.events ?? [];
  const findings = runRuleMapping(events, normalized);
  const provisional = buildResult(normalized, findings, {
    enabled: Boolean(normalized.useLlm),
    provider: normalized.useLlm ? "ollama" : "none",
    model: normalized.model,
    status: normalized.useLlm ? "unavailable" : "skipped"
  });

  if (!normalized.useLlm) {
    return provisional;
  }

  const llm = await callOllamaForNotes(normalized, provisional);
  return {
    ...provisional,
    summary: llm.summary ?? provisional.summary,
    llm: llm.trace
  };
}

export function runRuleMapping(events: SecurityEvent[], input?: Pick<AnalysisInput, "query" | "notes" | "raw">): TechniqueFinding[] {
  const accumulators = new Map<string, FindingAccumulator>();
  const searchCorpus = buildCorpus(events, input);

  for (const item of searchCorpus) {
    for (const rule of mappingRules) {
      if (!rule.patterns.some((pattern) => pattern.test(item.text))) {
        continue;
      }

      const technique = techniqueById.get(rule.techniqueId);
      if (!technique) {
        continue;
      }

      const current =
        accumulators.get(rule.techniqueId) ??
        ({
          rule,
          evidence: new Set<string>(),
          eventIndexes: new Set<number>(),
          confidence: rule.confidence,
          severity: rule.severity
        } satisfies FindingAccumulator);

      current.evidence.add(item.evidence);
      if (item.eventIndex >= 0) {
        current.eventIndexes.add(item.eventIndex);
      }
      current.confidence = Math.min(0.99, Math.max(current.confidence, rule.confidence + Math.min(current.evidence.size, 4) * 0.02));
      current.severity = moreSevere(current.severity, rule.severity);
      accumulators.set(rule.techniqueId, current);
    }
  }

  return [...accumulators.entries()]
    .map(([techniqueId, accumulator]) => toFinding(techniqueId, accumulator))
    .sort((left, right) => {
      const severityDelta = severityRank[right.severity] - severityRank[left.severity];
      return severityDelta || right.confidence - left.confidence || left.techniqueId.localeCompare(right.techniqueId);
    });
}

function buildResult(input: AnalysisInput, findings: TechniqueFinding[], llm: LlmTrace): AnalysisResult {
  const createdAt = new Date().toISOString();
  const riskScore = calculateRiskScore(findings);
  const eventCount = input.events?.length ?? 0;
  const summary =
    findings.length > 0
      ? `${findings.length} ATT&CK technique${findings.length === 1 ? "" : "s"} mapped across ${eventCount} event${eventCount === 1 ? "" : "s"}. Highest confidence: ${findings[0]?.techniqueId} ${findings[0]?.techniqueName}.`
      : `No seeded ATT&CK mappings found across ${eventCount} event${eventCount === 1 ? "" : "s"}. Try adding raw process, authentication, network, DNS, or registry evidence.`;

  return {
    id: randomUUID(),
    createdAt,
    title: input.title || "Untitled analysis",
    source: input.source,
    query: input.query,
    notes: input.notes,
    eventCount,
    riskScore,
    summary,
    findings,
    d3fendCoverage: buildD3FendCoverage(findings),
    rawSample: (input.events ?? []).slice(0, 10),
    llm
  };
}

function buildCorpus(events: SecurityEvent[], input?: Pick<AnalysisInput, "query" | "notes" | "raw">): Array<{ text: string; evidence: string; eventIndex: number }> {
  const fromEvents = events.map((event, index) => {
    const text = flattenEvent(event);
    return {
      text,
      evidence: summarizeEvidence(event, text),
      eventIndex: index
    };
  });

  const supplementalValues = events.length > 0 ? [input?.query, input?.notes] : [input?.query, input?.notes, input?.raw];
  const supplemental = supplementalValues
    .filter(Boolean)
    .map((text) => ({
      text: String(text),
      evidence: String(text).slice(0, 240),
      eventIndex: -1
    }));

  return [...fromEvents, ...supplemental].filter((item) => item.text.trim().length > 0);
}

function flattenEvent(event: SecurityEvent): string {
  return Object.entries(event)
    .map(([key, value]) => `${key}=${formatValue(value)}`)
    .join(" ");
}

function formatValue(value: unknown): string {
  if (typeof value === "string") {
    return value;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return String(value);
  }

  if (value === null || value === undefined) {
    return "";
  }

  return JSON.stringify(value);
}

function summarizeEvidence(event: SecurityEvent, flattened: string): string {
  const preferredKeys = ["_time", "host", "user", "src", "dest", "process_name", "process", "CommandLine", "command", "_raw"];
  const fragments = preferredKeys
    .map((key) => (event[key] === undefined ? undefined : `${key}=${formatValue(event[key])}`))
    .filter(Boolean);

  return (fragments.length > 0 ? fragments.join(" | ") : flattened).slice(0, 320);
}

function toFinding(techniqueId: string, accumulator: FindingAccumulator): TechniqueFinding {
  const technique = techniqueById.get(techniqueId) ?? attackTechniques[0];
  return {
    techniqueId,
    techniqueName: technique.name,
    tacticIds: technique.tacticIds,
    confidence: Number(accumulator.confidence.toFixed(2)),
    severity: accumulator.severity,
    evidence: [...accumulator.evidence].slice(0, 6),
    eventIndexes: [...accumulator.eventIndexes].sort((left, right) => left - right),
    rationale: accumulator.rule.rationale,
    dataSources: technique.dataSources,
    d3fendIds: technique.d3fendIds,
    detectionIdeas: accumulator.rule.detectionIdeas,
    splunkSearches: accumulator.rule.splunkSearches
  };
}

function moreSevere(left: Severity, right: Severity): Severity {
  return severityRank[right] > severityRank[left] ? right : left;
}

function calculateRiskScore(findings: TechniqueFinding[]): number {
  if (findings.length === 0) {
    return 0;
  }

  const weighted = findings.reduce((total, finding) => total + finding.confidence * severityRank[finding.severity] * 25, 0);
  const breadthBonus = Math.min(18, findings.length * 2);
  return Math.min(100, Math.round(weighted / Math.max(1, findings.length) + breadthBonus));
}

function buildD3FendCoverage(findings: TechniqueFinding[]): D3FendCoverage[] {
  const coverage = new Map<string, D3FendCoverage>();

  for (const finding of findings) {
    for (const d3fendId of finding.d3fendIds) {
      const defensiveTechnique = d3fendById.get(d3fendId);
      if (!defensiveTechnique) {
        continue;
      }

      const current =
        coverage.get(d3fendId) ??
        ({
          techniqueId: d3fendId,
          name: defensiveTechnique.name,
          category: defensiveTechnique.category,
          mappedAttackIds: [],
          rationale: `Supports validation or improvement of detections for ${defensiveTechnique.name}.`
        } satisfies D3FendCoverage);

      current.mappedAttackIds.push(finding.techniqueId);
      coverage.set(d3fendId, current);
    }
  }

  return [...coverage.values()].map((item) => ({
    ...item,
    mappedAttackIds: [...new Set(item.mappedAttackIds)].sort()
  }));
}
