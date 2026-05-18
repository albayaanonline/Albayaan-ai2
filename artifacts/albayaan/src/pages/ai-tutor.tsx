import { useState, useRef, useEffect, useCallback } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Send, Mic, SquareSquare, Loader2, Bot, Volume2, VolumeX } from "lucide-react";
import { useCreateOpenaiConversation } from "@workspace/api-client-react";
import { useVoiceRecorder, useVoiceStream } from "@workspace/integrations-openai-ai-react/audio";
import { useToast } from "@/hooks/use-toast";
import { useElevenLabs } from "@/hooks/use-elevenlabs";

const PERSONAS = [
  { id: "english",     name: "Aisha",       subject: "English",     avatar: "/images/teacher-english.png",     elevenLabsPersona: "aisha" },
  { id: "quran",       name: "Sheikh Omar", subject: "Quran",        avatar: "/images/teacher-quran.png",       elevenLabsPersona: "sheikh_omar" },
  { id: "business",   name: "James",       subject: "Business",    avatar: "/images/teacher-business.png",    elevenLabsPersona: "james" },
  { id: "programming",name: "Sana",        subject: "Programming", avatar: "/images/teacher-programming.png", elevenLabsPersona: "sana" },
  { id: "design",     name: "Leila",       subject: "Design",      avatar: "/images/teacher-design.png",      elevenLabsPersona: "leila" },
];

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function AiTutor() {
  const [selectedPersona, setSelectedPersona] = useState(PERSONAS[0]);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const createConversation = useCreateOpenaiConversation();

  const tts = useElevenLabs({
    teacherPersona: selectedPersona.elevenLabsPersona,
    onError: () => {
      // silently fail TTS — chat still works
    },
  });

  const initConversation = useCallback(async (persona: typeof PERSONAS[0]) => {
    try {
      const res = await createConversation.mutateAsync({
        data: { title: `${persona.name} - ${persona.subject} Session` } as never,
      });
      setConversationId(res.id);
      const greeting = `Hello! I'm ${persona.name}, your ${persona.subject} tutor. How can I help you today?`;
      setMessages([{ role: "assistant", content: greeting }]);
      if (voiceEnabled) tts.speak(greeting);
    } catch {
      toast({ title: "Failed to start session", variant: "destructive" });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [voiceEnabled]);

  useEffect(() => {
    initConversation(PERSONAS[0]);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handlePersonaSelect = (persona: typeof PERSONAS[0]) => {
    tts.stop();
    setSelectedPersona(persona);
    setMessages([]);
    initConversation(persona);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !conversationId) return;
    const userMsg = inputValue.trim();
    setInputValue("");
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setIsTyping(true);
    tts.stop();

    try {
      const response = await fetch(`/api/openai/conversations/${conversationId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: userMsg }),
      });
      if (!response.body) throw new Error("No response body");

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      let fullResponse = "";

      setMessages(prev => [...prev, { role: "assistant", content: "" }]);

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          try {
            const parsed = JSON.parse(line.slice(6)) as { content?: string; done?: boolean };
            if (parsed.done) break;
            if (parsed.content) {
              fullResponse += parsed.content;
              setMessages(prev => {
                const updated = [...prev];
                updated[updated.length - 1] = { role: "assistant", content: fullResponse };
                return updated;
              });
            }
          } catch { /* skip malformed chunk */ }
        }
      }

      if (voiceEnabled && fullResponse) {
        tts.speak(fullResponse);
      }
    } catch {
      toast({ title: "Message failed", variant: "destructive" });
    } finally {
      setIsTyping(false);
    }
  };

  const { state: recordState, startRecording, stopRecording } = useVoiceRecorder();
  const { streamVoiceResponse } = useVoiceStream({
    workletPath: "/audio-playback-worklet.js",
    onTranscript: (text) => {
      setMessages(prev => {
        const updated = [...prev];
        if (updated[updated.length - 1]?.role === "assistant") {
          updated[updated.length - 1] = { role: "assistant", content: updated[updated.length - 1].content + " " + text };
        } else {
          updated.push({ role: "assistant", content: text });
        }
        return updated;
      });
    },
  });

  const handleVoiceRecording = async () => {
    if (recordState === "recording") {
      const blob = await stopRecording();
      if (blob && conversationId) {
        setMessages(prev => [...prev, { role: "user", content: "🎤 Voice message" }]);
        setIsTyping(true);
        try {
          await streamVoiceResponse(`/api/openai/conversations/${conversationId}/voice-messages`, blob);
        } catch {
          toast({ title: "Voice failed", variant: "destructive" });
        } finally {
          setIsTyping(false);
        }
      }
    } else {
      startRecording();
    }
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isTyping]);

  return (
    <DashboardLayout activePath="/ai-tutor">
      <div className="flex flex-col h-[calc(100vh-8rem)] max-w-5xl mx-auto bg-card border border-border rounded-xl shadow-xl overflow-hidden">

        {/* Persona Selector */}
        <div className="bg-secondary border-b border-border p-4 flex items-center gap-3 overflow-x-auto no-scrollbar">
          <div className="flex gap-3 flex-1">
            {PERSONAS.map(p => (
              <button
                key={p.id}
                onClick={() => handlePersonaSelect(p)}
                className={`flex items-center gap-3 px-3 py-2 rounded-full cursor-pointer transition-all whitespace-nowrap border ${
                  selectedPersona.id === p.id
                    ? "bg-primary/20 border-primary/50 shadow-[0_0_12px_rgba(234,179,8,0.15)]"
                    : "border-transparent hover:bg-secondary-foreground/5"
                }`}
              >
                <Avatar className="h-9 w-9 border border-primary/30">
                  <AvatarImage src={p.avatar} />
                  <AvatarFallback>{p.name.charAt(0)}</AvatarFallback>
                </Avatar>
                <div className="text-left">
                  <p className={`text-sm font-bold leading-tight ${selectedPersona.id === p.id ? "text-primary" : "text-foreground"}`}>{p.name}</p>
                  <p className="text-xs text-muted-foreground">{p.subject}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Voice toggle */}
          <Button
            variant="ghost"
            size="icon"
            onClick={() => {
              if (voiceEnabled) tts.stop();
              setVoiceEnabled(v => !v);
            }}
            className={`shrink-0 ml-2 ${voiceEnabled ? "text-primary" : "text-muted-foreground"}`}
            title={voiceEnabled ? "Mute teacher voice" : "Enable teacher voice"}
          >
            {voiceEnabled ? <Volume2 className="h-5 w-5" /> : <VolumeX className="h-5 w-5" />}
          </Button>
        </div>

        {/* ElevenLabs speaking indicator */}
        {tts.isPlaying && (
          <div className="bg-primary/10 border-b border-primary/20 px-4 py-1.5 flex items-center gap-2 text-xs text-primary">
            <span className="flex gap-0.5">
              {[0, 80, 160].map(d => (
                <span key={d} className="inline-block w-1 h-3 bg-primary rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
              ))}
            </span>
            {selectedPersona.name} is speaking…
            <button onClick={tts.stop} className="ml-auto underline hover:no-underline">Stop</button>
          </div>
        )}

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6" ref={scrollRef}>
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`flex gap-3 max-w-[80%] ${msg.role === "user" ? "flex-row-reverse" : ""}`}>
                {msg.role === "assistant" && (
                  <Avatar className="h-8 w-8 border border-primary/30 shrink-0 mt-1">
                    <AvatarImage src={selectedPersona.avatar} />
                    <AvatarFallback><Bot className="h-4 w-4" /></AvatarFallback>
                  </Avatar>
                )}
                <div className={`relative group p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground rounded-tr-sm"
                    : "bg-secondary text-foreground rounded-tl-sm"
                }`}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                  {msg.role === "assistant" && msg.content && voiceEnabled && (
                    <button
                      onClick={() => tts.speak(msg.content)}
                      className="absolute -bottom-2 -right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-primary rounded-full p-1 shadow"
                      title="Replay voice"
                    >
                      <Volume2 className="h-3 w-3 text-primary-foreground" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start">
              <div className="flex gap-3">
                <Avatar className="h-8 w-8 border border-primary/30 shrink-0">
                  <AvatarImage src={selectedPersona.avatar} />
                  <AvatarFallback><Bot className="h-4 w-4" /></AvatarFallback>
                </Avatar>
                <div className="p-4 rounded-2xl bg-secondary rounded-tl-sm flex items-center gap-1">
                  {[0, 150, 300].map(d => (
                    <div key={d} className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: `${d}ms` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-background border-t border-border">
          {tts.isLoading && (
            <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1">
              <Loader2 className="h-3 w-3 animate-spin" /> Generating voice…
            </p>
          )}
          <div className="flex items-center gap-2">
            <Input
              value={inputValue}
              onChange={e => setInputValue(e.target.value)}
              onKeyDown={e => e.key === "Enter" && !e.shiftKey && handleSendMessage()}
              placeholder={`Ask ${selectedPersona.name} anything…`}
              className="flex-1 bg-secondary border-none"
              disabled={isTyping || recordState === "recording"}
            />
            <Button
              variant="outline"
              size="icon"
              onClick={handleVoiceRecording}
              className={`shrink-0 transition-all ${recordState === "recording" ? "bg-primary/20 border-primary animate-pulse text-primary" : "text-muted-foreground"}`}
            >
              {recordState === "recording" ? <SquareSquare className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </Button>
            <Button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isTyping}
              className="bg-primary text-primary-foreground shrink-0"
            >
              {isTyping ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
