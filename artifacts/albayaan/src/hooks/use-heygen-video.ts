/**
 * React hook for HeyGen avatar video generation in lesson pages.
 */
import { useState, useCallback } from "react";
import { createLessonVideo, waitForVideo, type HeyGenVideoStatus } from "@/lib/api-integrations";

export type VideoState = "idle" | "creating" | "processing" | "ready" | "failed";

export interface UseHeyGenVideoOptions {
  onReady?: (videoUrl: string) => void;
  onError?: (err: Error) => void;
}

export function useHeyGenVideo(options: UseHeyGenVideoOptions = {}) {
  const [state, setState] = useState<VideoState>("idle");
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [thumbnailUrl, setThumbnailUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState<HeyGenVideoStatus | null>(null);

  const generateLessonVideo = useCallback(
    async (req: {
      lessonScript: string;
      subject: string;
      teacherPersona?: string;
      lessonTitle?: string;
    }) => {
      setState("creating");
      setError(null);
      setVideoUrl(null);
      setThumbnailUrl(null);

      try {
        const { videoId } = await createLessonVideo(req);
        setState("processing");

        const final = await waitForVideo(
          videoId,
          (status) => {
            setProgress(status);
          },
          8000,
          300_000
        );

        if (final.status === "completed" && final.videoUrl) {
          setVideoUrl(final.videoUrl);
          setThumbnailUrl(final.thumbnailUrl);
          setState("ready");
          options.onReady?.(final.videoUrl);
        } else {
          throw new Error(final.error ?? "Video generation failed");
        }
      } catch (err) {
        const message = err instanceof Error ? err.message : "Video generation failed";
        setState("failed");
        setError(message);
        options.onError?.(err instanceof Error ? err : new Error(message));
      }
    },
    [options]
  );

  const reset = useCallback(() => {
    setState("idle");
    setVideoUrl(null);
    setThumbnailUrl(null);
    setError(null);
    setProgress(null);
  }, []);

  return {
    generateLessonVideo,
    reset,
    state,
    videoUrl,
    thumbnailUrl,
    progress,
    error,
    isIdle: state === "idle",
    isLoading: state === "creating" || state === "processing",
    isReady: state === "ready",
    isFailed: state === "failed",
  };
}
