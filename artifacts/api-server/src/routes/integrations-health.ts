/**
 * Integration health and test routes.
 *
 * GET  /api/integrations/status     — Check which integrations are configured
 * POST /api/integrations/test/openai        — Test OpenAI connectivity
 * POST /api/integrations/test/elevenlabs    — Test ElevenLabs connectivity
 * POST /api/integrations/test/heygen        — Test HeyGen connectivity
 * POST /api/integrations/test/did           — Test D-ID connectivity
 */
import { Router } from "express";
import {
  getOpenAIConfig,
  getElevenLabsConfig,
  getHeyGenConfig,
  getDIDConfig,
} from "../lib/api-config";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();


router.get("/integrations/status", (_req, res) => {
  const openaiCfg = getOpenAIConfig();
  const elevenLabsCfg = getElevenLabsConfig();
  const heygenCfg = getHeyGenConfig();
  const didCfg = getDIDConfig();

  return res.json({
    integrations: {
      openai: {
        configured: openaiCfg.available,
        provider: "Replit AI Proxy (no key required)",
        features: ["AI lesson generation", "Streaming chat tutor", "Voice chat", "Quiz generation", "Study plan", "Homework checker"],
      },
      elevenlabs: {
        configured: elevenLabsCfg.available,
        provider: "ElevenLabs API",
        features: ["Text-to-speech", "Streaming audio", "Teacher voice personas", "Multilingual TTS"],
      },
      heygen: {
        configured: heygenCfg.available,
        provider: "HeyGen API",
        features: ["AI avatar video generation", "Teacher avatar personas", "Lesson video creation"],
      },
      did: {
        configured: didCfg.available,
        provider: "D-ID API",
        features: ["Talking avatar clips", "AI agent with knowledge base", "Real-time avatar chat"],
      },
    },
    database: { configured: true, provider: "PostgreSQL + Drizzle ORM" },
    timestamp: new Date().toISOString(),
  });
});

router.post("/integrations/test/openai", async (req, res) => {
  const start = Date.now();
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      max_completion_tokens: 50,
      messages: [{ role: "user", content: "Say 'Albayaan Online AI is ready!' in exactly those words." }],
    });
    const text = response.choices[0]?.message?.content ?? "";
    return res.json({
      ok: true,
      integration: "openai",
      response: text,
      latencyMs: Date.now() - start,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return res.status(500).json({ ok: false, integration: "openai", error: message, latencyMs: Date.now() - start });
  }
});

router.post("/integrations/test/elevenlabs", async (req, res) => {
  const start = Date.now();
  try {
    const config = getElevenLabsConfig();
    if (!config.available) {
      return res.status(503).json({ ok: false, integration: "elevenlabs", error: "ELEVENLABS_API_KEY not configured", latencyMs: Date.now() - start });
    }

    // Use voices endpoint — requires no special permissions beyond basic API access
    const response = await fetch(`${config.baseUrl}/voices`, {
      headers: { "xi-api-key": config.key },
    });

    if (!response.ok) {
      const detail = await response.text();
      return res.status(response.status).json({ ok: false, integration: "elevenlabs", error: `HTTP ${response.status}`, detail, latencyMs: Date.now() - start });
    }

    const data = await response.json() as { voices: Array<{ voice_id: string; name: string }> };
    return res.json({
      ok: true,
      integration: "elevenlabs",
      voiceCount: data.voices?.length ?? 0,
      sampleVoices: (data.voices ?? []).slice(0, 3).map(v => v.name),
      latencyMs: Date.now() - start,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return res.status(500).json({ ok: false, integration: "elevenlabs", error: message, latencyMs: Date.now() - start });
  }
});

router.post("/integrations/test/heygen", async (req, res) => {
  const start = Date.now();
  try {
    const config = getHeyGenConfig();
    if (!config.available) {
      return res.status(503).json({ ok: false, integration: "heygen", error: "HEYGEN_API_KEY not configured", latencyMs: Date.now() - start });
    }

    const response = await fetch(`${config.baseUrl}/v2/user/remaining_quota`, {
      headers: { "X-Api-Key": config.key },
    });

    if (!response.ok) {
      return res.status(response.status).json({ ok: false, integration: "heygen", error: `HTTP ${response.status}`, latencyMs: Date.now() - start });
    }

    const data = await response.json() as { data?: { remaining_quota: number } };
    return res.json({
      ok: true,
      integration: "heygen",
      remainingQuota: data.data?.remaining_quota ?? null,
      latencyMs: Date.now() - start,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return res.status(500).json({ ok: false, integration: "heygen", error: message, latencyMs: Date.now() - start });
  }
});

router.post("/integrations/test/did", async (req, res) => {
  const start = Date.now();
  try {
    const config = getDIDConfig();
    if (!config.available) {
      return res.status(503).json({ ok: false, integration: "did", error: "DID_API_KEY not configured", latencyMs: Date.now() - start });
    }

    const auth = `Basic ${Buffer.from(config.key + ":").toString("base64")}`;
    const response = await fetch(`${config.baseUrl}/credits`, {
      headers: { Authorization: auth, Accept: "application/json" },
    });

    if (!response.ok) {
      return res.status(response.status).json({ ok: false, integration: "did", error: `HTTP ${response.status}`, latencyMs: Date.now() - start });
    }

    const data = await response.json() as { remaining?: number; total?: number };
    return res.json({
      ok: true,
      integration: "did",
      creditsRemaining: data.remaining ?? null,
      creditsTotal: data.total ?? null,
      latencyMs: Date.now() - start,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return res.status(500).json({ ok: false, integration: "did", error: message, latencyMs: Date.now() - start });
  }
});

export default router;
