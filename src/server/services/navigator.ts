import type { AnalysisResult, NavigatorLayer, Severity } from "../../shared/types.js";

const severityColors: Record<Severity, string> = {
  low: "#c7e9b4",
  medium: "#ffe08a",
  high: "#ff9f6e",
  critical: "#d95f59"
};

export function toNavigatorLayer(result: AnalysisResult): NavigatorLayer {
  return {
    name: `Runestone - ${result.title}`,
    versions: {
      navigator: "5.0.0",
      layer: "4.5"
    },
    domain: "enterprise-attack",
    description: `${result.summary}\n\nGenerated locally by Runestone from ${result.source} evidence.`,
    filters: {
      platforms: ["Windows", "macOS", "Linux", "Network"]
    },
    sorting: 0,
    layout: {
      layout: "side",
      aggregateFunction: "average",
      showID: true,
      showName: true,
      showAggregateScores: false
    },
    techniques: result.findings.map((finding) => ({
      techniqueID: finding.techniqueId,
      score: Math.round(finding.confidence * 100),
      color: severityColors[finding.severity],
      comment: finding.rationale,
      enabled: true,
      metadata: [
        { name: "Severity", value: finding.severity },
        { name: "Confidence", value: String(finding.confidence) },
        { name: "D3FEND", value: finding.d3fendIds.join(", ") || "n/a" },
        { name: "Evidence count", value: String(finding.evidence.length) }
      ]
    })),
    gradient: {
      colors: ["#c7e9b4", "#ffe08a", "#ff9f6e", "#d95f59"],
      minValue: 0,
      maxValue: 100
    },
    legendItems: [
      { label: "Low", color: severityColors.low },
      { label: "Medium", color: severityColors.medium },
      { label: "High", color: severityColors.high },
      { label: "Critical", color: severityColors.critical }
    ]
  };
}
