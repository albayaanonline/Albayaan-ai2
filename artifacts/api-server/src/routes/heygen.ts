/**
 * HeyGen integration routes — AI avatar video generation (V3 API).
 * Requires: HEYGEN_API_KEY environment secret.
 *
 * POST /api/heygen/videos              — Create avatar video (V3)
 * GET  /api/heygen/videos/:id          — Poll video status
 * GET  /api/heygen/avatars             — List available avatars
 * GET  /api/heygen/voices              — List HeyGen voices
 * POST /api/heygen/lesson-video        — Generate lesson video (convenience)
 * POST /api/heygen/video-agents        — Create a HeyGen video agent
 * POST /api/heygen/video-translations  — Translate a video to another language
 * POST /api/heygen/lipsyncs            — Create a lipsync job
 * GET  /api/heygen/lipsyncs/:id        — Get lipsync job status
 */
import { Router } from "express";
import {
  getHeyGenConfig,
  assertAvailable,
  handleIntegrationError,
} from "../lib/api-config";

const router = Router();

const TEACHER_AVATAR_IDS: Record<string, string> = {
  aisha: "Daisy-inskirt-20220818",
  sheikh_omar: "Bryan-inshirt-20220912",
  james: "Eric_public_pro2_20230608",
  sana: "Anna_public_3_20240108",
  leila: "Abigail_expressive_2024112501",
};

async function heygenFetch(
  path: string,
  config: ReturnType<typeof getHeyGenConfig>,
  options: RequestInit = {}
) {
  return fetch(`${config.baseUrl}${path}`, {
    ...options,
    headers: {
      "x-api-key": config.key,
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });
}

router.get("/heygen/avatars", async (req, res) => {
  try {
    const config = getHeyGenConfig();
    assertAvailable(config, "HeyGen");

    const response = await heygenFetch("/v2/avatars", config);
    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, err }, "HeyGen avatars failed");
      return res.status(response.status).json({ error: "Failed to list avatars", detail: err });
    }
    const data = await response.json() as {
      data: { avatars: Array<{ avatar_id: string; avatar_name: string; gender: string; preview_image_url: string }> };
    };
    return res.json({
      avatars: data.data?.avatars ?? [],
      teacherPresets: TEACHER_AVATAR_IDS,
    });
  } catch (err) {
    req.log.error({ err }, "HeyGen avatars error");
    return handleIntegrationError(err, res, "HeyGen");
  }
});

router.get("/heygen/voices", async (req, res) => {
  try {
    const config = getHeyGenConfig();
    assertAvailable(config, "HeyGen");

    const response = await heygenFetch("/v2/voices", config);
    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, err }, "HeyGen voices failed");
      return res.status(response.status).json({ error: "Failed to list voices", detail: err });
    }
    const data = await response.json() as {
      data: { voices: Array<{ voice_id: string; language: string; gender: string; display_name: string }> };
    };
    return res.json({ voices: data.data?.voices ?? [] });
  } catch (err) {
    req.log.error({ err }, "HeyGen voices error");
    return handleIntegrationError(err, res, "HeyGen");
  }
});

// V3: Create avatar video
router.post("/heygen/videos", async (req, res) => {
  try {
    const config = getHeyGenConfig();
    assertAvailable(config, "HeyGen");

    const {
      script,
      avatarId,
      teacherPersona,
      voiceId,
      title,
    } = req.body as {
      script: string;
      avatarId?: string;
      teacherPersona?: string;
      voiceId?: string;
      title?: string;
    };

    if (!script?.trim()) {
      return res.status(400).json({ error: "script is required" });
    }
    if (script.length > 1500) {
      return res.status(400).json({ error: "script must be under 1500 characters" });
    }

    const resolvedAvatarId =
      avatarId ??
      (teacherPersona
        ? TEACHER_AVATAR_IDS[teacherPersona.toLowerCase().replace(/\s+/g, "_")]
        : null) ??
      TEACHER_AVATAR_IDS.aisha;

    const payload: Record<string, unknown> = {
      avatar_id: resolvedAvatarId,
      script,
      ...(voiceId ? { voice_id: voiceId } : {}),
      ...(title ? { title } : {}),
    };

    const response = await heygenFetch("/v3/videos", config, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, err }, "HeyGen V3 video creation failed");
      return res.status(response.status).json({ error: "Video generation failed", detail: err });
    }

    const data = await response.json() as { video_id?: string; id?: string; status?: string };
    const videoId = data.video_id ?? data.id ?? "";
    return res.status(202).json({
      videoId,
      status: data.status ?? "processing",
      pollUrl: `/api/heygen/videos/${videoId}`,
    });
  } catch (err) {
    req.log.error({ err }, "HeyGen video error");
    return handleIntegrationError(err, res, "HeyGen");
  }
});

router.get("/heygen/videos/:id", async (req, res) => {
  try {
    const config = getHeyGenConfig();
    assertAvailable(config, "HeyGen");

    const { id } = req.params;
    const response = await heygenFetch(`/v1/video_status.get?video_id=${id}`, config);

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, videoId: id, err }, "HeyGen video status failed");
      return res.status(response.status).json({ error: "Failed to get video status", detail: err });
    }

    const data = await response.json() as {
      data: {
        video_id: string;
        status: string;
        video_url?: string;
        thumbnail_url?: string;
        duration?: number;
        error?: string;
      };
    };
    return res.json({
      videoId: data.data?.video_id,
      status: data.data?.status,
      videoUrl: data.data?.video_url ?? null,
      thumbnailUrl: data.data?.thumbnail_url ?? null,
      duration: data.data?.duration ?? null,
      error: data.data?.error ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "HeyGen video status error");
    return handleIntegrationError(err, res, "HeyGen");
  }
});

// Convenience: lesson video using teacher persona
router.post("/heygen/lesson-video", async (req, res) => {
  try {
    const config = getHeyGenConfig();
    assertAvailable(config, "HeyGen");

    const { lessonScript, subject, teacherPersona, lessonTitle, voiceId } = req.body as {
      lessonScript: string;
      subject: string;
      teacherPersona?: string;
      lessonTitle?: string;
      voiceId?: string;
    };

    if (!lessonScript?.trim()) {
      return res.status(400).json({ error: "lessonScript is required" });
    }

    const script = lessonScript.slice(0, 1400);
    const personaKey = (teacherPersona ?? subject ?? "aisha").toLowerCase().replace(/\s+/g, "_");
    const resolvedAvatarId = TEACHER_AVATAR_IDS[personaKey] ?? TEACHER_AVATAR_IDS.aisha;

    const payload: Record<string, unknown> = {
      avatar_id: resolvedAvatarId,
      script,
      ...(voiceId ? { voice_id: voiceId } : {}),
      title: lessonTitle ?? `${subject} Lesson`,
    };

    const response = await heygenFetch("/v3/videos", config, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, err }, "HeyGen lesson video failed");
      return res.status(response.status).json({ error: "Lesson video generation failed", detail: err });
    }

    const data = await response.json() as { video_id?: string; id?: string; status?: string };
    const videoId = data.video_id ?? data.id ?? "";
    return res.status(202).json({
      videoId,
      status: "processing",
      estimatedSeconds: 60,
      pollUrl: `/api/heygen/videos/${videoId}`,
      message: "Video is being generated. Poll pollUrl every 10 seconds to check status.",
    });
  } catch (err) {
    req.log.error({ err }, "HeyGen lesson video error");
    return handleIntegrationError(err, res, "HeyGen");
  }
});

// V3: Create a HeyGen video agent (streaming avatar)
router.post("/heygen/video-agents", async (req, res) => {
  try {
    const config = getHeyGenConfig();
    assertAvailable(config, "HeyGen");

    const { prompt, avatarId, teacherPersona, voiceId } = req.body as {
      prompt: string;
      avatarId?: string;
      teacherPersona?: string;
      voiceId?: string;
    };

    if (!prompt?.trim()) {
      return res.status(400).json({ error: "prompt is required" });
    }

    const personaKey = (teacherPersona ?? "aisha").toLowerCase().replace(/\s+/g, "_");
    const resolvedAvatarId =
      avatarId ?? TEACHER_AVATAR_IDS[personaKey] ?? TEACHER_AVATAR_IDS.aisha;

    const payload: Record<string, unknown> = {
      prompt,
      avatar_id: resolvedAvatarId,
      ...(voiceId ? { voice_id: voiceId } : {}),
    };

    const response = await heygenFetch("/v3/video-agents", config, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, err }, "HeyGen video-agent creation failed");
      return res.status(response.status).json({ error: "Video agent creation failed", detail: err });
    }

    const data = await response.json() as { agent_id?: string; id?: string; status?: string; session_url?: string };
    return res.status(201).json({
      agentId: data.agent_id ?? data.id,
      status: data.status ?? "created",
      sessionUrl: data.session_url ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "HeyGen video-agent error");
    return handleIntegrationError(err, res, "HeyGen");
  }
});

// V3: Translate a video to other languages
router.post("/heygen/video-translations", async (req, res) => {
  try {
    const config = getHeyGenConfig();
    assertAvailable(config, "HeyGen");

    const { video, outputLanguages } = req.body as {
      video: { type: string; url: string };
      outputLanguages: string[];
    };

    if (!video?.url) {
      return res.status(400).json({ error: "video.url is required" });
    }
    if (!outputLanguages?.length) {
      return res.status(400).json({ error: "outputLanguages array is required" });
    }

    const response = await heygenFetch("/v3/video-translations", config, {
      method: "POST",
      body: JSON.stringify({ video, output_languages: outputLanguages }),
    });

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, err }, "HeyGen translation failed");
      return res.status(response.status).json({ error: "Video translation failed", detail: err });
    }

    const data = await response.json() as { translation_id?: string; id?: string; status?: string };
    return res.status(202).json({
      translationId: data.translation_id ?? data.id,
      status: data.status ?? "processing",
      outputLanguages,
    });
  } catch (err) {
    req.log.error({ err }, "HeyGen translation error");
    return handleIntegrationError(err, res, "HeyGen");
  }
});

// V3: Lip-sync a video with custom audio
router.post("/heygen/lipsyncs", async (req, res) => {
  try {
    const config = getHeyGenConfig();
    assertAvailable(config, "HeyGen");

    const { video, audio, title, mode = "speed", callbackUrl, callbackId } = req.body as {
      video: { type: string; url: string };
      audio: { type: string; url: string };
      title?: string;
      mode?: "speed" | "accuracy";
      callbackUrl?: string;
      callbackId?: string;
    };

    if (!video?.url || !audio?.url) {
      return res.status(400).json({ error: "video.url and audio.url are required" });
    }

    const payload: Record<string, unknown> = {
      video,
      audio,
      mode,
      ...(title ? { title } : {}),
      ...(callbackUrl ? { callback_url: callbackUrl } : {}),
      ...(callbackId ? { callback_id: callbackId } : {}),
    };

    const response = await heygenFetch("/v3/lipsyncs", config, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, err }, "HeyGen lipsync failed");
      return res.status(response.status).json({ error: "Lipsync creation failed", detail: err });
    }

    const data = await response.json() as { lipsync_id?: string; id?: string; status?: string };
    const lipsyncId = data.lipsync_id ?? data.id ?? "";
    return res.status(202).json({
      lipsyncId,
      status: data.status ?? "processing",
      pollUrl: `/api/heygen/lipsyncs/${lipsyncId}`,
    });
  } catch (err) {
    req.log.error({ err }, "HeyGen lipsync error");
    return handleIntegrationError(err, res, "HeyGen");
  }
});

router.get("/heygen/lipsyncs/:id", async (req, res) => {
  try {
    const config = getHeyGenConfig();
    assertAvailable(config, "HeyGen");

    const { id } = req.params;
    const response = await heygenFetch(`/v3/lipsyncs/${id}`, config);

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, lipsyncId: id, err }, "HeyGen lipsync status failed");
      return res.status(response.status).json({ error: "Failed to get lipsync status", detail: err });
    }

    const data = await response.json() as {
      id: string;
      status: string;
      video_url?: string;
      error?: string;
    };
    return res.json({
      lipsyncId: data.id,
      status: data.status,
      videoUrl: data.video_url ?? null,
      error: data.error ?? null,
    });
  } catch (err) {
    req.log.error({ err }, "HeyGen lipsync status error");
    return handleIntegrationError(err, res, "HeyGen");
  }
});

export default router;
