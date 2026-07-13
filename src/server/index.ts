import cors from "@fastify/cors";
import Fastify, { type FastifyInstance } from "fastify";
import { attackTactics, attackTechniques, d3fendTechniques } from "../shared/knowledge.js";
import type { AnalysisInput } from "../shared/types.js";
import { analyzeEvidence } from "./services/analysisEngine.js";
import { normalizeSplunkWebhook } from "./services/inputParser.js";
import { toNavigatorLayer } from "./services/navigator.js";
import { getOllamaHealth } from "./services/ollama.js";
import { getAnalysis, getDatabasePath, listAnalyses, saveAnalysis } from "./services/storage.js";

const port = Number(process.env.PORT || 8787);
const host = process.env.HOST || "127.0.0.1";

export function createServer(): FastifyInstance {
  const app = Fastify({
    logger: {
      level: process.env.LOG_LEVEL || "info"
    },
    bodyLimit: 10 * 1024 * 1024
  });

  app.register(cors, {
    origin: true
  });

  app.get("/api/health", async () => {
    const ollama = await getOllamaHealth();
    return {
      ok: true,
      service: "runestone",
      databasePath: getDatabasePath(),
      ollama
    };
  });

  app.get("/api/knowledge", async () => ({
    tactics: attackTactics,
    techniques: attackTechniques,
    d3fend: d3fendTechniques
  }));

  app.get("/api/analyses", async () => ({
    analyses: listAnalyses()
  }));

  app.get<{ Params: { id: string } }>("/api/analyses/:id", async (request, reply) => {
    const analysis = getAnalysis(request.params.id);
    if (!analysis) {
      return reply.code(404).send({ error: "Analysis not found" });
    }

    return analysis;
  });

  app.get<{ Params: { id: string } }>("/api/analyses/:id/navigator-layer", async (request, reply) => {
    const analysis = getAnalysis(request.params.id);
    if (!analysis) {
      return reply.code(404).send({ error: "Analysis not found" });
    }

    return reply.header("content-disposition", `attachment; filename="${safeFilename(analysis.title)}-attack-layer.json"`).send(toNavigatorLayer(analysis));
  });

  app.post<{ Body: AnalysisInput }>("/api/analyze", async (request, reply) => {
    const body = request.body;
    if (!body || typeof body !== "object") {
      return reply.code(400).send({ error: "Expected analysis input body" });
    }

    const result = await analyzeEvidence({
      ...body,
      source: body.source || "manual"
    });

    saveAnalysis(result);
    return reply.code(201).send(result);
  });

  app.post("/api/webhooks/splunk", async (request, reply) => {
    const token = process.env.SPLUNK_WEBHOOK_TOKEN;
    const webhookToken = request.headers["x-runestone-token"] ?? request.headers["x-detection-mapper-token"];
    if (token && webhookToken !== token) {
      return reply.code(401).send({ error: "Invalid Splunk webhook token" });
    }

    const input = normalizeSplunkWebhook(request.body);
    const result = await analyzeEvidence(input);
    saveAnalysis(result);
    return reply.code(202).send(result);
  });

  return app;
}

if (process.env.NODE_ENV !== "test") {
  const app = createServer();
  app.listen({ port, host }).catch((error) => {
    app.log.error(error);
    process.exit(1);
  });
}

function safeFilename(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "")
    .slice(0, 80);
}
