/**
 * HeyGen integration routes — AI avatar video generation.
 * Requires: HEYGEN_API_KEY environment secret.
 *
 * POST /api/heygen/videos           — Create avatar video from script
 * GET  /api/heygen/videos/:id       — Poll video status
 * GET  /api/heygen/avatars          — List available avatars
 * GET  /api/heygen/voices           — List available HeyGen voices
 * POST /api/heygen/lesson-video     — Generate a lesson video (convenience)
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

async function heygenFetch(path: string, config: ReturnType<typeof getHeyGenConfig>, options: RequestInit = {}) {
  const url = `${config.baseUrl}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      "X-Api-Key": config.key,
      "Content-Type": "application/json",
      ...(options.headers ?? {}),
    },
  });
  return response;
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
      data: { avatars: Array<{ avatar_id: string; avatar_name: string; gender: string; preview_image_url: string }> }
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
      data: { voices: Array<{ voice_id: string; language: string; gender: string; display_name: string }> }
    };
    return res.json({ voices: data.data?.voices ?? [] });
  } catch (err) {
    req.log.error({ err }, "HeyGen voices error");
    return handleIntegrationError(err, res, "HeyGen");
  }
});

router.post("/heygen/videos", async (req, res) => {
  try {
    const config = getHeyGenConfig();
    assertAvailable(config, "HeyGen");

    const {
      script,
      avatarId,
      teacherPersona,
      voiceId,
      backgroundId = "subtle_color_wall_01",
      width = 1280,
      height = 720,
      title,
    } = req.body as {
      script: string;
      avatarId?: string;
      teacherPersona?: string;
      voiceId?: string;
      backgroundId?: string;
      width?: number;
      height?: number;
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
      (teacherPersona ? TEACHER_AVATAR_IDS[teacherPersona.toLowerCase().replace(" ", "_")] : null) ??
      TEACHER_AVATAR_IDS.aisha;

    const payload = {
      video_inputs: [
        {
          character: {
            type: "avatar",
            avatar_id: resolvedAvatarId,
            avatar_style: "normal",
          },
          voice: {
            type: "text",
            input_text: script,
            ...(voiceId ? { voice_id: voiceId } : {}),
          },
          background: {
            type: "preset",
            value: backgroundId,
          },
        },
      ],
      dimension: { width, height },
      ...(title ? { title } : {}),
    };

    const response = await heygenFetch("/v2/video/generate", config, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, err }, "HeyGen video creation failed");
      return res.status(response.status).json({ error: "Video generation failed", detail: err });
    }

    const data = await response.json() as { data: { video_id: string } };
    return res.status(202).json({
      videoId: data.data?.video_id,
      status: "processing",
      pollUrl: `/api/heygen/videos/${data.data?.video_id}`,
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
      data: { video_id: string; status: string; video_url?: string; thumbnail_url?: string; duration?: number; error?: string }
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

router.post("/heygen/lesson-video", async (req, res) => {
  try {
    const config = getHeyGenConfig();
    assertAvailable(config, "HeyGen");

    const { lessonScript, subject, teacherPersona, lessonTitle } = req.body as {
      lessonScript: string;
      subject: string;
      teacherPersona?: string;
      lessonTitle?: string;
    };

    if (!lessonScript?.trim()) {
      return res.status(400).json({ error: "lessonScript is required" });
    }

    const script = lessonScript.slice(0, 1400);
    const resolvedPersona = teacherPersona ?? subject ?? "aisha";
    const resolvedAvatarId =
      TEACHER_AVATAR_IDS[resolvedPersona.toLowerCase().replace(" ", "_")] ??
      TEACHER_AVATAR_IDS.aisha;

    const payload = {
      video_inputs: [
        {
          character: {
            type: "avatar",
            avatar_id: resolvedAvatarId,
            avatar_style: "normal",
          },
          voice: {
            type: "text",
            input_text: script,
          },
          background: {
            type: "preset",
            value: "subtle_color_wall_01",
          },
        },
      ],
      dimension: { width: 1280, height: 720 },
      title: lessonTitle ?? `${subject} Lesson`,
    };

    const response = await heygenFetch("/v2/video/generate", config, {
      method: "POST",
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const err = await response.text();
      req.log.error({ status: response.status, err }, "HeyGen lesson video creation failed");
      return res.status(response.status).json({ error: "Lesson video generation failed", detail: err });
    }

    const data = await response.json() as { data: { video_id: string } };
    return res.status(202).json({
      videoId: data.data?.video_id,
      status: "processing",
      estimatedSeconds: 60,
      pollUrl: `/api/heygen/videos/${data.data?.video_id}`,
      message: "Video is being generated. Poll the pollUrl every 10 seconds to check status.",
    });
  } catch (err) {
    req.log.error({ err }, "HeyGen lesson video error");
    return handleIntegrationError(err, res, "HeyGen");
  }
});

export default router;
