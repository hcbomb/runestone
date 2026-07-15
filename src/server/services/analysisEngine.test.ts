import { describe, expect, it } from "vitest";
import { analyzeEvidence, runRuleMapping } from "./analysisEngine.js";

describe("analysis engine", () => {
  it("maps encoded powershell and lsass evidence to ATT&CK techniques", async () => {
    const result = await analyzeEvidence({
      source: "sample",
      title: "unit sample",
      useLlm: false,
      events: [
        {
          host: "wrk-01",
          user: "alice",
          process_name: "powershell.exe",
          CommandLine: "powershell.exe -enc SQBFAFgA"
        },
        {
          host: "wrk-01",
          process_name: "procdump.exe",
          CommandLine: "procdump.exe -ma lsass.exe c:\\temp\\lsass.dmp"
        }
      ]
    });

    expect(result.findings.map((finding) => finding.techniqueId)).toContain("T1059.001");
    expect(result.findings.map((finding) => finding.techniqueId)).toContain("T1003.001");
    expect(result.d3fendCoverage.map((coverage) => coverage.techniqueId)).toContain("D3-PSA");
    expect(result.riskScore).toBeGreaterThan(70);
  });

  it("uses query text as mapping evidence when events are unavailable", () => {
    const findings = runRuleMapping([], {
      query: 'index=synthetic "EventCode=1102" OR "wevtutil cl"'
    });

    expect(findings[0]?.techniqueId).toBe("T1070.001");
  });
});
