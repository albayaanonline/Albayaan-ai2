/**
 * Central API configuration and key validation.
 * All keys are read from process.env — never hardcoded.
 */

export interface ApiConfig {
  key: string;
  baseUrl: string;
  available: boolean;
}

function requireEnv(key: string): string | undefined {
  const val = process.env[key];
  return val ? val.trim() : undefined;
}

export function getElevenLabsConfig(): ApiConfig {
  const key = requireEnv("ELEVENLABS_API_KEY") ?? "";
  return {
    key,
    baseUrl: "https://api.elevenlabs.io/v1",
    available: key.length > 0,
  };
}

export function getHeyGenConfig(): ApiConfig {
  const key = requireEnv("HEYGEN_API_KEY") ?? "";
  return {
    key,
    baseUrl: "https://api.heygen.com",
    available: key.length > 0,
  };
}

export function getDIDConfig(): ApiConfig {
  const key = requireEnv("DID_API_KEY") ?? "";
  return {
    key,
    baseUrl: "https://api.d-id.com",
    available: key.length > 0,
  };
}

export function getOpenAIConfig() {
  const baseUrl = requireEnv("AI_INTEGRATIONS_OPENAI_BASE_URL") ?? requireEnv("OPENAI_API_KEY") ? "https://api.openai.com/v1" : "";
  const key = requireEnv("AI_INTEGRATIONS_OPENAI_API_KEY") ?? requireEnv("OPENAI_API_KEY") ?? "";
  return {
    baseUrl,
    key,
    available: key.length > 0,
  };
}

export function assertAvailable(config: ApiConfig, name: string): void {
  if (!config.available) {
    throw new IntegrationUnavailableError(
      `${name} integration is not configured. Please set the required API key in your environment secrets.`
    );
  }
}

export class IntegrationUnavailableError extends Error {
  readonly statusCode = 503;
  constructor(message: string) {
    super(message);
    this.name = "IntegrationUnavailableError";
  }
}

export function handleIntegrationError(
  err: unknown,
  res: import("express").Response,
  context: string
) {
  if (err instanceof IntegrationUnavailableError) {
    return res.status(503).json({
      error: err.message,
      integration: context,
      configured: false,
    });
  }
  const message = err instanceof Error ? err.message : "Unknown error";
  return res.status(500).json({ error: message, integration: context });
}
