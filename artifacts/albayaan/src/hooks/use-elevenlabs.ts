/**
 * React hook for ElevenLabs text-to-speech in the Albayaan tutor UI.
 */
import { useState, useRef, useCallback } from "react";
import { generateSpeech } from "@/lib/api-integrations";

export type SpeechState = "idle" | "loading" | "playing" | "error";

export interface UseElevenLabsOptions {
  teacherPersona?: string;
  voiceId?: string;
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: Error) => void;
}

export function useElevenLabs(options: UseElevenLabsOptions = {}) {
  const [state, setState] = useState<SpeechState>("idle");
  const [error, setError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);

  const stopSpeech = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }
    if (objectUrlRef.current) {
      URL.revokeObjectURL(objectUrlRef.current);
      objectUrlRef.current = null;
    }
    setState("idle");
  }, []);

  const speak = useCallback(
    async (text: string) => {
      stopSpeech();
      setState("loading");
      setError(null);

      try {
        const url = await generateSpeech({
          text,
          teacherPersona: options.teacherPersona,
          voiceId: options.voiceId,
        });

        objectUrlRef.current = url;
        const audio = new Audio(url);
        audioRef.current = audio;

        audio.addEventListener("ended", () => {
          URL.revokeObjectURL(url);
          objectUrlRef.current = null;
          audioRef.current = null;
          setState("idle");
          options.onEnd?.();
        });

        audio.addEventListener("error", () => {
          setState("error");
          setError("Audio playback failed");
          options.onError?.(new Error("Audio playback failed"));
        });

        setState("playing");
        options.onStart?.();
        await audio.play();
      } catch (err) {
        const message = err instanceof Error ? err.message : "Speech generation failed";
        setState("error");
        setError(message);
        options.onError?.(err instanceof Error ? err : new Error(message));
      }
    },
    [options, stopSpeech]
  );

  return {
    speak,
    stop: stopSpeech,
    state,
    error,
    isLoading: state === "loading",
    isPlaying: state === "playing",
    isIdle: state === "idle",
  };
}
