import type { AnalysisInput, SecurityEvent } from "../../shared/types.js";

type SplunkEnvelope = {
  result?: SecurityEvent;
  results?: SecurityEvent[];
  events?: SecurityEvent[];
  search_name?: string;
  search?: string;
  sid?: string;
};

export function normalizeAnalysisInput(input: AnalysisInput): AnalysisInput {
  const title = input.title?.trim() || deriveTitle(input);
  const events = normalizeEvents(input);

  return {
    ...input,
    title,
    events,
    raw: input.raw?.trim(),
    query: input.query?.trim(),
    notes: input.notes?.trim()
  };
}

export function normalizeSplunkWebhook(payload: unknown): AnalysisInput {
  const body = isRecord(payload) ? (payload as SplunkEnvelope & Record<string, unknown>) : {};
  const events = collectSplunkEvents(body);
  const searchName = stringValue(body.search_name) ?? stringValue(body.name) ?? "Splunk webhook";
  const query = stringValue(body.search) ?? stringValue(body.query);

  return normalizeAnalysisInput({
    source: "webhook",
    title: searchName,
    query,
    notes: stringValue(body.sid) ? `Splunk SID: ${String(body.sid)}` : undefined,
    events,
    raw: events.length === 0 ? JSON.stringify(payload, null, 2) : undefined,
    useLlm: false
  });
}

export function normalizeEvents(input: Pick<AnalysisInput, "events" | "raw" | "query" | "notes">): SecurityEvent[] {
  if (Array.isArray(input.events) && input.events.length > 0) {
    return input.events.filter(isRecord) as SecurityEvent[];
  }

  const raw = input.raw?.trim();
  if (raw) {
    const parsed = parseRawPayload(raw);
    if (parsed.length > 0) {
      return parsed;
    }
  }

  const fallback = [input.query, input.notes].filter(Boolean).join("\n");
  return fallback ? [{ _raw: fallback }] : [];
}

function collectSplunkEvents(body: Record<string, unknown>): SecurityEvent[] {
  const candidates = [body.results, body.events, body.result];
  for (const candidate of candidates) {
    if (Array.isArray(candidate)) {
      return candidate.filter(isRecord) as SecurityEvent[];
    }
    if (isRecord(candidate)) {
      return [candidate as SecurityEvent];
    }
  }

  if (isRecord(body.payload)) {
    return collectSplunkEvents(body.payload as Record<string, unknown>);
  }

  return [];
}

function parseRawPayload(raw: string): SecurityEvent[] {
  const json = parseJson(raw);
  if (Array.isArray(json)) {
    return json.filter(isRecord) as SecurityEvent[];
  }
  if (isRecord(json)) {
    const nested = collectSplunkEvents(json);
    return nested.length > 0 ? nested : [json as SecurityEvent];
  }

  const jsonLines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map(parseJson);

  if (jsonLines.length > 0 && jsonLines.every(isRecord)) {
    return jsonLines as SecurityEvent[];
  }

  const csv = parseCsv(raw);
  if (csv.length > 0) {
    return csv;
  }

  return raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => ({ _raw: line }));
}

function parseCsv(raw: string): SecurityEvent[] {
  const lines = raw
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

  if (lines.length < 2 || !lines[0]?.includes(",")) {
    return [];
  }

  const headers = splitCsvLine(lines[0]);
  if (headers.length < 2) {
    return [];
  }

  return lines.slice(1).map((line) => {
    const values = splitCsvLine(line);
    return Object.fromEntries(headers.map((header, index) => [header, values[index] ?? ""]));
  });
}

function splitCsvLine(line: string): string[] {
  const values: string[] = [];
  let current = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const character = line[index];
    const next = line[index + 1];

    if (character === '"' && next === '"') {
      current += '"';
      index += 1;
      continue;
    }

    if (character === '"') {
      quoted = !quoted;
      continue;
    }

    if (character === "," && !quoted) {
      values.push(current);
      current = "";
      continue;
    }

    current += character;
  }

  values.push(current);
  return values.map((value) => value.trim());
}

function parseJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return undefined;
  }
}

function deriveTitle(input: AnalysisInput): string {
  if (input.query) {
    return input.query.length > 72 ? `${input.query.slice(0, 72)}...` : input.query;
  }

  if (input.source === "splunk" || input.source === "webhook") {
    return "Splunk evidence import";
  }

  return "Manual evidence import";
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringValue(value: unknown): string | undefined {
  return typeof value === "string" && value.trim() ? value.trim() : undefined;
}
