import { existsSync } from "node:fs";
import { spawnSync } from "node:child_process";

const candidates = [
  "python3",
  "/Users/henry/.cache/codex-runtimes/codex-primary-runtime/dependencies/python/bin/python3"
];

let lastResult;

for (const python of candidates) {
  if (python.startsWith("/") && !existsSync(python)) {
    continue;
  }

  const result = spawnSync(python, ["scripts/generate_docs_pdf.py"], {
    encoding: "utf8",
    stdio: "pipe"
  });
  lastResult = result;

  if (result.status === 0) {
    if (result.stdout) {
      process.stdout.write(result.stdout);
    }
    process.exit(0);
  }
}

if (lastResult?.error) {
  console.error(lastResult.error.message);
} else if (lastResult?.stderr) {
  console.error(lastResult.stderr);
}

console.error("Unable to generate PDFs. Install ReportLab with: python3 -m pip install reportlab");
process.exit(lastResult?.status ?? 1);
