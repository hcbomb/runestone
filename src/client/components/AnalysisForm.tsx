import { Brain, FlaskConical, Send, Upload } from "lucide-react";
import { useState } from "react";
import type { AnalysisInput, SourceKind } from "../../shared/types.js";
import { sampleEvidence } from "../lib/sample.js";

type AnalysisFormProps = {
  onSubmit: (input: AnalysisInput) => Promise<void>;
  loading: boolean;
};

export function AnalysisForm({ onSubmit, loading }: AnalysisFormProps) {
  const [title, setTitle] = useState("Public synthetic detection workflow sample");
  const [source, setSource] = useState<SourceKind>("sample");
  const [query, setQuery] = useState('index=synthetic (cmd.exe OR "EventCode=4625")');
  const [raw, setRaw] = useState(sampleEvidence);
  const [notes, setNotes] = useState("Use synthetic public data for demos. The POC maps seeded public rules first, then builds analyst validation context.");
  const [useLlm, setUseLlm] = useState(false);
  const [model, setModel] = useState("llama3.1:8b");

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    await onSubmit({
      title,
      source,
      query,
      notes,
      raw,
      useLlm,
      model
    });
  }

  return (
    <form className="analysis-form" onSubmit={submit}>
      <div className="form-header">
        <div>
          <h2>Evidence Import</h2>
          <p>Send Splunk result slices, saved-search exports, or raw event samples into the mapper.</p>
        </div>
        <button className="secondary icon-label" type="button" onClick={() => setRaw(sampleEvidence)} title="Load sample evidence">
          <FlaskConical size={16} aria-hidden="true" />
          Sample
        </button>
      </div>

      <label>
        <span>Title</span>
        <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Investigation name" />
      </label>

      <div className="form-grid">
        <label>
          <span>Source</span>
          <select value={source} onChange={(event) => setSource(event.target.value as SourceKind)}>
            <option value="splunk">Splunk</option>
            <option value="manual">Manual</option>
            <option value="sample">Sample</option>
          </select>
        </label>

        <label>
          <span>Ollama model</span>
          <input value={model} onChange={(event) => setModel(event.target.value)} disabled={!useLlm} />
        </label>
      </div>

      <label>
        <span>Splunk query or analyst note</span>
        <textarea className="query" value={query} onChange={(event) => setQuery(event.target.value)} />
      </label>

      <label>
        <span>Evidence payload</span>
        <textarea className="payload" value={raw} onChange={(event) => setRaw(event.target.value)} spellCheck={false} />
      </label>

      <label>
        <span>Context</span>
        <textarea className="notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
      </label>

      <div className="form-actions">
        <label className="toggle">
          <input checked={useLlm} onChange={(event) => setUseLlm(event.target.checked)} type="checkbox" />
          <Brain size={16} aria-hidden="true" />
          <span>Ask Ollama for analyst summary</span>
        </label>

        <button className="primary icon-label" type="submit" disabled={loading}>
          {loading ? <Upload size={16} aria-hidden="true" /> : <Send size={16} aria-hidden="true" />}
          {loading ? "Analyzing" : "Analyze"}
        </button>
      </div>
    </form>
  );
}
