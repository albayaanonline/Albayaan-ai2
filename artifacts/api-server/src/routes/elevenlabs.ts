/**
 * ElevenLabs integration routes — AI voice generation.
 * Requires: ELEVENLABS_API_KEY environment secret.
 *
 * POST /api/elevenlabs/tts          — Generate speech from text
 * GET  /api/elevenlabs/voices       — List available voices
 * POST /api/elevenlabs/tts/stream   — Stream audio (chunked transfer)
 */
import { Router } from "express";
import {
  getElevenLabsConfig,
  assertAvailable,
  handleIntegrationError,
} from "../lib/api-config";

const router = Router();

const DEFAULT_VOICE_ID = "EXAVITQu4vr4xnSDxMaL"; // Sarah — natural, clear
const DEFAULT_MODEL = "eleven_multilingual_v2";

const VOICE_PRESETS: Record<string, string> = {
  aisha: "EXAVITQu4vr4xnSDxMaL",   // Sarah — warm female
  sheikh_omar: "VR6AewLTigWG4xSOukaG", // Arnold — deep male
  james: "pNInz6obpgDQGcFmaJgB",     // Adam — confident male
  sana: "jsCqWAovK2LkecY7zXl4",      // Freya — bright female
  leila: "z9fAnlkpzviPz146aGWa",     // Glinda — expressive female
};

router.get("/elevenlabs/voices", async (req, res) => {
  try {
    const config = getElevenLabsConfig();
    assertAvailable(config, "ElevenLabs");

    const response = await fetch(`${config.baseUrl}/voices`, {
      headers: {
        "xi-api-key": config.key,
        "Content-Type": "application/json",
      },
    });

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, err }, "ElevenLabs voices failed");
      return res.status(response.status).json({ error: "Failed to fetch voices", detail: err });
    }

    const data = await response.json() as { voices: Array<{ voice_id: string; name: string; category: string }> };
    return res.json({
      voices: data.voices.map(v => ({
        id: v.voice_id,
        name: v.name,
        category: v.category,
      })),
      presets: VOICE_PRESETS,
    });
  } catch (err) {
    req.log.error({ err }, "ElevenLabs voices error");
    return handleIntegrationError(err, res, "ElevenLabs");
  }
});

router.post("/elevenlabs/tts", async (req, res) => {
  try {
    const config = getElevenLabsConfig();
    assertAvailable(config, "ElevenLabs");

    const {
      text,
      voiceId,
      teacherPersona,
      modelId = DEFAULT_MODEL,
      stability = 0.5,
      similarity_boost = 0.75,
      style = 0.0,
      use_speaker_boost = true,
    } = req.body as {
      text: string;
      voiceId?: string;
      teacherPersona?: string;
      modelId?: string;
      stability?: number;
      similarity_boost?: number;
      style?: number;
      use_speaker_boost?: boolean;
    };

    if (!text?.trim()) {
      return res.status(400).json({ error: "text is required" });
    }
    if (text.length > 5000) {
      return res.status(400).json({ error: "text must be under 5000 characters" });
    }

    const resolvedVoiceId =
      voiceId ??
      (teacherPersona ? VOICE_PRESETS[teacherPersona.toLowerCase().replace(" ", "_")] : null) ??
      DEFAULT_VOICE_ID;

    const response = await fetch(
      `${config.baseUrl}/text-to-speech/${resolvedVoiceId}`,
      {
        method: "POST",
        headers: {
          "xi-api-key": config.key,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text,
          model_id: modelId,
          voice_settings: { stability, similarity_boost, style, use_speaker_boost },
        }),
      }
    );

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, voiceId: resolvedVoiceId, err }, "ElevenLabs TTS failed");
      return res.status(response.status).json({ error: "Voice generation failed", detail: err });
    }

    const audioBuffer = Buffer.from(await response.arrayBuffer());
    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Content-Length", audioBuffer.byteLength.toString());
    res.setHeader("X-Voice-Id", resolvedVoiceId);
    return res.send(audioBuffer);
  } catch (err) {
    req.log.error({ err }, "ElevenLabs TTS error");
    return handleIntegrationError(err, res, "ElevenLabs");
  }
});

router.post("/elevenlabs/tts/stream", async (req, res) => {
  try {
    const config = getElevenLabsConfig();
    assertAvailable(config, "ElevenLabs");

    const {
      text,
      voiceId,
      teacherPersona,
      modelId = DEFAULT_MODEL,
      stability = 0.5,
      similarity_boost = 0.75,
    } = req.body as {
      text: string;
      voiceId?: string;
      teacherPersona?: string;
      modelId?: string;
      stability?: number;
      similarity_boost?: number;
    };

    if (!text?.trim()) {
      return res.status(400).json({ error: "text is required" });
    }

    const resolvedVoiceId =
      voiceId ??
      (teacherPersona ? VOICE_PRESETS[teacherPersona.toLowerCase().replace(" ", "_")] : null) ??
      DEFAULT_VOICE_ID;

    const upstream = await fetch(
      `${config.baseUrl}/text-to-speech/${resolvedVoiceId}/stream`,
      {
        method: "POST",
        headers: {
          "xi-api-key": config.key,
          "Content-Type": "application/json",
          Accept: "audio/mpeg",
        },
        body: JSON.stringify({
          text,
          model_id: modelId,
          voice_settings: { stability, similarity_boost },
        }),
      }
    );

    if (!upstream.ok) {
      const err = await upstream.text();
      req.log.error({ status: upstream.status, err }, "ElevenLabs stream failed");
      return res.status(upstream.status).json({ error: "Voice stream failed", detail: err });
    }

    res.setHeader("Content-Type", "audio/mpeg");
    res.setHeader("Transfer-Encoding", "chunked");
    res.setHeader("X-Voice-Id", resolvedVoiceId);

    const reader = upstream.body!.getReader();
    const pump = async () => {
      const { done, value } = await reader.read();
      if (done) { res.end(); return; }
      res.write(Buffer.from(value));
      await pump();
    };
    await pump();
    return res;
  } catch (err) {
    req.log.error({ err }, "ElevenLabs stream error");
    return handleIntegrationError(err, res, "ElevenLabs");
  }
});

export default router;
