/**
 * Frontend utilities for Albayaan Online AI integrations.
 * All requests route through the Express API — no API keys in the browser.
 */

const BASE = "/api";

export interface IntegrationStatus {
  configured: boolean;
  provider: string;
  features: string[];
}

export interface IntegrationsStatusResponse {
  integrations: {
    openai: IntegrationStatus;
    elevenlabs: IntegrationStatus;
    heygen: IntegrationStatus;
    did: IntegrationStatus;
  };
  database: { configured: boolean; provider: string };
  timestamp: string;
}

export interface TestResult {
  ok: boolean;
  integration: string;
  latencyMs: number;
  error?: string;
  [key: string]: unknown;
}

// ─── Integrations Status ─────────────────────────────────────────────────────

export async function fetchIntegrationsStatus(): Promise<IntegrationsStatusResponse> {
  const res = await fetch(`${BASE}/integrations/status`);
  if (!res.ok) throw new Error("Failed to fetch integration status");
  return res.json() as Promise<IntegrationsStatusResponse>;
}

export async function testIntegration(name: "openai" | "elevenlabs" | "heygen" | "did"): Promise<TestResult> {
  const res = await fetch(`${BASE}/integrations/test/${name}`, { method: "POST" });
  return res.json() as Promise<TestResult>;
}

// ─── ElevenLabs TTS ──────────────────────────────────────────────────────────

export interface TTSOptions {
  text: string;
  voiceId?: string;
  teacherPersona?: string;
  modelId?: string;
  stability?: number;
  similarity_boost?: number;
}

/**
 * Generate speech audio from text using ElevenLabs.
 * Returns an object URL that can be used as an <audio> src.
 * Caller is responsible for calling URL.revokeObjectURL() when done.
 */
export async function generateSpeech(options: TTSOptions): Promise<string> {
  const res = await fetch(`${BASE}/elevenlabs/tts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(options),
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" })) as { error: string };
    throw new Error(err.error ?? `TTS failed: HTTP ${res.status}`);
  }

  const blob = await res.blob();
  return URL.createObjectURL(blob);
}

/**
 * Play teacher speech for a given text using the appropriate voice.
 * Returns the Audio element so the caller can control playback.
 */
export async function playTeacherSpeech(
  text: string,
  teacherPersona: string,
  onEnd?: () => void
): Promise<HTMLAudioElement> {
  const url = await generateSpeech({ text, teacherPersona });
  const audio = new Audio(url);
  audio.addEventListener("ended", () => {
    URL.revokeObjectURL(url);
    onEnd?.();
  });
  await audio.play();
  return audio;
}

export interface ElevenLabsVoice {
  id: string;
  name: string;
  category: string;
}

export async function fetchVoices(): Promise<{ voices: ElevenLabsVoice[]; presets: Record<string, string> }> {
  const res = await fetch(`${BASE}/elevenlabs/voices`);
  if (!res.ok) throw new Error("Failed to fetch voices");
  return res.json() as Promise<{ voices: ElevenLabsVoice[]; presets: Record<string, string> }>;
}

// ─── HeyGen Avatar Videos ────────────────────────────────────────────────────

export interface HeyGenVideoRequest {
  script: string;
  avatarId?: string;
  teacherPersona?: string;
  voiceId?: string;
  title?: string;
}

export interface HeyGenVideoStatus {
  videoId: string;
  status: "processing" | "completed" | "failed" | "pending";
  videoUrl: string | null;
  thumbnailUrl: string | null;
  duration: number | null;
  error: string | null;
}

export async function createAvatarVideo(req: HeyGenVideoRequest): Promise<{ videoId: string; pollUrl: string }> {
  const res = await fetch(`${BASE}/heygen/videos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" })) as { error: string };
    throw new Error(err.error ?? `HeyGen failed: HTTP ${res.status}`);
  }
  return res.json() as Promise<{ videoId: string; pollUrl: string }>;
}

export async function getVideoStatus(videoId: string): Promise<HeyGenVideoStatus> {
  const res = await fetch(`${BASE}/heygen/videos/${videoId}`);
  if (!res.ok) throw new Error(`Failed to get video status: HTTP ${res.status}`);
  return res.json() as Promise<HeyGenVideoStatus>;
}

/**
 * Poll HeyGen until video is ready or failed.
 * Calls onProgress every intervalMs milliseconds with current status.
 */
export async function waitForVideo(
  videoId: string,
  onProgress: (status: HeyGenVideoStatus) => void,
  intervalMs = 8000,
  maxWaitMs = 300_000
): Promise<HeyGenVideoStatus> {
  const deadline = Date.now() + maxWaitMs;
  while (Date.now() < deadline) {
    const status = await getVideoStatus(videoId);
    onProgress(status);
    if (status.status === "completed" || status.status === "failed") return status;
    await new Promise(r => setTimeout(r, intervalMs));
  }
  throw new Error("Video generation timed out after 5 minutes");
}

export async function createLessonVideo(req: {
  lessonScript: string;
  subject: string;
  teacherPersona?: string;
  lessonTitle?: string;
}): Promise<{ videoId: string; pollUrl: string; estimatedSeconds: number }> {
  const res = await fetch(`${BASE}/heygen/lesson-video`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" })) as { error: string };
    throw new Error(err.error ?? `HeyGen lesson video failed: HTTP ${res.status}`);
  }
  return res.json() as Promise<{ videoId: string; pollUrl: string; estimatedSeconds: number }>;
}

// ─── D-ID Talking Avatars ────────────────────────────────────────────────────

export interface DIDTalkRequest {
  script: string;
  presenterUrl?: string;
  teacherPersona?: string;
  voice?: { type: string; voice_id?: string; language?: string };
}

export interface DIDTalkStatus {
  talkId: string;
  status: "created" | "started" | "done" | "error";
  videoUrl: string | null;
  duration: number | null;
  error: { kind: string; description: string } | null;
}

export async function createTalkingAvatar(req: DIDTalkRequest): Promise<{ talkId: string; pollUrl: string }> {
  const res = await fetch(`${BASE}/did/talks`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" })) as { error: string };
    throw new Error(err.error ?? `D-ID failed: HTTP ${res.status}`);
  }
  return res.json() as Promise<{ talkId: string; pollUrl: string }>;
}

export async function getTalkStatus(talkId: string): Promise<DIDTalkStatus> {
  const res = await fetch(`${BASE}/did/talks/${talkId}`);
  if (!res.ok) throw new Error(`Failed to get talk status: HTTP ${res.status}`);
  return res.json() as Promise<DIDTalkStatus>;
}

export async function waitForTalk(
  talkId: string,
  onProgress: (status: DIDTalkStatus) => void,
  intervalMs = 3000,
  maxWaitMs = 120_000
): Promise<DIDTalkStatus> {
  const deadline = Date.now() + maxWaitMs;
  while (Date.now() < deadline) {
    const status = await getTalkStatus(talkId);
    onProgress(status);
    if (status.status === "done" || status.status === "error") return status;
    await new Promise(r => setTimeout(r, intervalMs));
  }
  throw new Error("Talking avatar timed out after 2 minutes");
}

export async function createDIDAIAgent(req: {
  name: string;
  teacherPersona?: string;
  knowledgeId?: string;
  systemPrompt?: string;
}): Promise<{ agentId: string; chatUrl: string }> {
  const res = await fetch(`${BASE}/did/agents`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(req),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" })) as { error: string };
    throw new Error(err.error ?? `D-ID agent creation failed: HTTP ${res.status}`);
  }
  return res.json() as Promise<{ agentId: string; chatUrl: string }>;
}

export async function chatWithDIDAgent(
  agentId: string,
  message: string,
  sessionId?: string
): Promise<{ talkId: string; videoUrl: string | null; sessionId: string | null }> {
  const res = await fetch(`${BASE}/did/agents/${agentId}/chat`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ message, sessionId }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ error: "Unknown error" })) as { error: string };
    throw new Error(err.error ?? `D-ID agent chat failed: HTTP ${res.status}`);
  }
  return res.json() as Promise<{ talkId: string; videoUrl: string | null; sessionId: string | null }>;
}
