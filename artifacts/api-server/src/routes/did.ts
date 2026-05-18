/**
 * D-ID integration routes — AI talking avatars and knowledge base.
 * Requires: DID_API_KEY environment secret.
 *
 * POST /api/did/talks               — Create a talking avatar clip
 * GET  /api/did/talks/:id           — Poll talk status
 * GET  /api/did/clips               — List available clips
 * POST /api/did/knowledge           — Create knowledge base from text
 * GET  /api/did/knowledge           — List knowledge bases
 * POST /api/did/agents              — Create an AI agent with knowledge base
 * POST /api/did/agents/:id/chat     — Chat with an AI agent
 */
import { Router } from "express";
import {
  getDIDConfig,
  assertAvailable,
  handleIntegrationError,
} from "../lib/api-config";

const router = Router();

const TEACHER_PRESENTER_IDS: Record<string, string> = {
  aisha: "amy-jcu7PgR6gWFNBDKQIbCNK",
  sheikh_omar: "noelle-zvEJcBBpMYKB8nPLaBrp",
  james: "ethan-zYaJfHB6TRG3aIrUm8Y9",
  sana: "amy-jcu7PgR6gWFNBDKQIbCNK",
  leila: "noelle-zvEJcBBpMYKB8nPLaBrp",
};

function didAuth(key: string): string {
  return `Basic ${Buffer.from(key + ":").toString("base64")}`;
}

async function didFetch(
  path: string,
  config: ReturnType<typeof getDIDConfig>,
  options: RequestInit = {}
) {
  return fetch(`${config.baseUrl}${path}`, {
    ...options,
    headers: {
      Authorization: didAuth(config.key),
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(options.headers ?? {}),
    },
  });
}

router.post("/did/talks", async (req, res) => {
  try {
    const config = getDIDConfig();
    assertAvailable(config, "D-ID");

    const {
      script,
      presenterUrl,
      teacherPersona,
      voice,
      background,
    } = req.body as {
      script: string;
      presenterUrl?: string;
      teacherPersona?: string;
      voice?: { type: string; voice_id?: string; language?: string };
      background?: { color?: string; image_url?: string };
    };

    if (!script?.trim()) {
      return res.status(400).json({ error: "script is required" });
    }

    const resolvedPresenter =
      presenterUrl ??
      (teacherPersona
        ? `https://create-images-results.d-id.com/api_docs/assets/${TEACHER_PRESENTER_IDS[teacherPersona.toLowerCase().replace(" ", "_")] ?? "amy-jcu7PgR6gWFNBDKQIbCNK"}.png`
        : `https://create-images-results.d-id.com/api_docs/assets/amy-jcu7PgR6gWFNBDKQIbCNK.png`);

    const payload = {
      script: {
        type: "text",
        input: script,
        provider: {
          type: "microsoft",
          voice_id: voice?.voice_id ?? "en-US-JennyNeural",
          ...(voice?.language ? { language: voice.language } : {}),
        },
      },
      source_url: resolvedPresenter,
      ...(background ? { background } : {}),
      config: {
        fluent: true,
        pad_audio: 0.0,
        stitch: true,
      },
    };

    const response = await didFetch("/talks", config, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, err }, "D-ID talk creation failed");
      return res.status(response.status).json({ error: "Talk creation failed", detail: err });
    }

    const data = await response.json() as { id: string; status: string };
    return res.status(202).json({
      talkId: data.id,
      status: data.status,
      pollUrl: `/api/did/talks/${data.id}`,
    });
  } catch (err) {
    req.log.error({ err }, "D-ID talk error");
    return handleIntegrationError(err, res, "D-ID");
  }
});

router.get("/did/talks/:id", async (req, res) => {
  try {
    const config = getDIDConfig();
    assertAvailable(config, "D-ID");

    const { id } = req.params;
    const response = await didFetch(`/talks/${id}`, config);

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, talkId: id, err }, "D-ID talk status failed");
      return res.status(response.status).json({ error: "Failed to get talk status", detail: err });
    }

    const data = await response.json() as {
      id: string;
      status: string;
      result_url?: string;
      duration?: number;
      error?: { kind: string; description: string };
    };

    return res.json({
      talkId: data.id,
      status: data.status,
      videoUrl: data.result_url ?? null,
      duration: data.duration ?? null,
      error: data.error ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "D-ID talk status error");
    return handleIntegrationError(err, res, "D-ID");
  }
});

router.post("/did/knowledge", async (req, res) => {
  try {
    const config = getDIDConfig();
    assertAvailable(config, "D-ID");

    const { name, description, documents } = req.body as {
      name: string;
      description?: string;
      documents: Array<{ content: string; title?: string }>;
    };

    if (!name?.trim()) {
      return res.status(400).json({ error: "name is required" });
    }
    if (!documents?.length) {
      return res.status(400).json({ error: "documents array is required" });
    }

    const response = await didFetch("/knowledge/sources", config, {
      method: "POST",
      body: JSON.stringify({
        name,
        description: description ?? name,
        source_type: "text",
        documents: documents.map(d => ({
          type: "text",
          content: d.content,
          title: d.title ?? name,
        })),
      }),
    });

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, err }, "D-ID knowledge creation failed");
      return res.status(response.status).json({ error: "Knowledge base creation failed", detail: err });
    }

    const data = await response.json() as { id: string; name: string; status: string };
    return res.status(201).json({
      knowledgeId: data.id,
      name: data.name,
      status: data.status,
    });
  } catch (err) {
    req.log.error({ err }, "D-ID knowledge error");
    return handleIntegrationError(err, res, "D-ID");
  }
});

router.get("/did/knowledge", async (req, res) => {
  try {
    const config = getDIDConfig();
    assertAvailable(config, "D-ID");

    const response = await didFetch("/knowledge/sources", config);
    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, err }, "D-ID knowledge list failed");
      return res.status(response.status).json({ error: "Failed to list knowledge bases", detail: err });
    }

    const data = await response.json() as { sources: Array<{ id: string; name: string; status: string; created_at: string }> };
    return res.json({ sources: data.sources ?? [] });
  } catch (err) {
    req.log.error({ err }, "D-ID knowledge list error");
    return handleIntegrationError(err, res, "D-ID");
  }
});

router.post("/did/agents", async (req, res) => {
  try {
    const config = getDIDConfig();
    assertAvailable(config, "D-ID");

    const { name, teacherPersona, knowledgeId, systemPrompt } = req.body as {
      name: string;
      teacherPersona?: string;
      knowledgeId?: string;
      systemPrompt?: string;
    };

    if (!name?.trim()) {
      return res.status(400).json({ error: "name is required" });
    }

    const presenterKey = teacherPersona?.toLowerCase().replace(" ", "_") ?? "aisha";
    const presenterId = TEACHER_PRESENTER_IDS[presenterKey] ?? TEACHER_PRESENTER_IDS.aisha;

    const payload: Record<string, unknown> = {
      name,
      llm: {
        type: "openai",
        provider: "openai",
        model: "gpt-4o",
        instructions: systemPrompt ??
          `You are ${name}, a knowledgeable teacher on the Albayaan Online educational platform. Be warm, encouraging, and thorough in your explanations.`,
      },
      presenter: {
        type: "talk",
        voice: {
          type: "microsoft",
          voice_id: "en-US-JennyNeural",
        },
        source_url: `https://create-images-results.d-id.com/api_docs/assets/${presenterId}.png`,
      },
    };

    if (knowledgeId) {
      payload.knowledge = { provider: "internal", source_id: knowledgeId };
    }

    const response = await didFetch("/agents", config, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, err }, "D-ID agent creation failed");
      return res.status(response.status).json({ error: "Agent creation failed", detail: err });
    }

    const data = await response.json() as { id: string; name: string; status: string };
    return res.status(201).json({
      agentId: data.id,
      name: data.name,
      status: data.status,
      chatUrl: `/api/did/agents/${data.id}/chat`,
    });
  } catch (err) {
    req.log.error({ err }, "D-ID agent error");
    return handleIntegrationError(err, res, "D-ID");
  }
});

router.post("/did/agents/:id/chat", async (req, res) => {
  try {
    const config = getDIDConfig();
    assertAvailable(config, "D-ID");

    const { id } = req.params;
    const { message, sessionId } = req.body as { message: string; sessionId?: string };

    if (!message?.trim()) {
      return res.status(400).json({ error: "message is required" });
    }

    const response = await didFetch(`/agents/${id}/chat${sessionId ? `/${sessionId}` : ""}`, config, {
      method: "POST",
      body: JSON.stringify({ messages: [{ role: "user", content: message }] }),
    });

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, agentId: id, err }, "D-ID agent chat failed");
      return res.status(response.status).json({ error: "Agent chat failed", detail: err });
    }

    const data = await response.json() as {
      id: string;
      status: string;
      result_url?: string;
      message?: string;
      session_id?: string;
    };

    return res.json({
      talkId: data.id,
      status: data.status,
      videoUrl: data.result_url ?? null,
      message: data.message ?? null,
      sessionId: data.session_id ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "D-ID agent chat error");
    return handleIntegrationError(err, res, "D-ID");
  }
});

export default router;
