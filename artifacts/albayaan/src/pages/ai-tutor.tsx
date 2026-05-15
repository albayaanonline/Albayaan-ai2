import { useState, useRef, useEffect } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Card } from "@/components/ui/card";
import { Send, Mic, SquareSquare, Loader2, Bot } from "lucide-react";
import { useCreateOpenaiConversation, useListOpenaiMessages } from "@workspace/api-client-react";
import { useVoiceRecorder, useVoiceStream } from "@workspace/integrations-openai-ai-react/audio";
import { useToast } from "@/hooks/use-toast";

const PERSONAS = [
  { id: "english", name: "Aisha", subject: "English", avatar: "/images/teacher-english.png" },
  { id: "quran", name: "Sheikh Omar", subject: "Quran", avatar: "/images/teacher-quran.png" },
  { id: "business", name: "James", subject: "Business", avatar: "/images/teacher-business.png" },
  { id: "programming", name: "Sana", subject: "Programming", avatar: "/images/teacher-programming.png" },
  { id: "design", name: "Leila", subject: "Design", avatar: "/images/teacher-design.png" },
];

export default function AiTutor() {
  const [selectedPersona, setSelectedPersona] = useState(PERSONAS[0]);
  const [conversationId, setConversationId] = useState<number | null>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();

  const createConversation = useCreateOpenaiConversation();
  
  const initConversation = async (persona: any) => {
    try {
      const res = await createConversation.mutateAsync({
        data: { title: `${persona.subject} Tutor Session`, subject: persona.subject } as any
      });
      setConversationId(res.id);
      setMessages([{ role: "assistant", content: `Hello! I am ${persona.name}, your ${persona.subject} tutor. How can I help you today?` }]);
    } catch (e) {
      toast({ title: "Failed to start session", variant: "destructive" });
    }
  };

  useEffect(() => {
    setSelectedPersona(PERSONAS[0]);
    initConversation(PERSONAS[0]);
  }, []);

  const handlePersonaSelect = (persona: any) => {
    setSelectedPersona(persona);
    setMessages([]);
    initConversation(persona);
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim() || !conversationId) return;
    
    const userMsg = inputValue;
    setInputValue("");
    setMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setIsTyping(true);
    
    try {
      const response = await fetch(`/api/openai/conversations/${conversationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: userMsg })
      });
      
      if (!response.body) throw new Error("No response body");
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      
      setMessages(prev => [...prev, { role: "assistant", content: "" }]);
      
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop() || '';
        
        for (const line of lines) {
          if (line.startsWith('data: ')) {
            try {
              const parsed = JSON.parse(line.slice(6));
              if (parsed.done) break;
              if (parsed.content) {
                setMessages(prev => {
                  const newMsgs = [...prev];
                  newMsgs[newMsgs.length - 1].content += parsed.content;
                  return newMsgs;
                });
              }
            } catch (e) {
              console.error("Parse error", e);
            }
          }
        }
      }
    } catch (e) {
      toast({ title: "Message failed", variant: "destructive" });
    } finally {
      setIsTyping(false);
    }
  };

  const { state, startRecording, stopRecording } = useVoiceRecorder();
  const { streamVoiceResponse } = useVoiceStream({ 
    workletPath: "/audio-playback-worklet.js",
    onTranscript: (text) => {
       setMessages(prev => {
         const newMsgs = [...prev];
         if (newMsgs[newMsgs.length - 1]?.role === "assistant") {
           newMsgs[newMsgs.length - 1].content += " " + text;
         } else {
           newMsgs.push({ role: "assistant", content: text });
         }
         return newMsgs;
       });
    }
  });

  const handleVoiceRecording = async () => {
    if (state === "recording") {
      const blob = await stopRecording();
      if (blob && conversationId) {
        setMessages(prev => [...prev, { role: "user", content: "🎤 Voice message" }]);
        setIsTyping(true);
        try {
          await streamVoiceResponse(`/api/openai/conversations/${conversationId}/voice-messages`, blob);
        } catch (e) {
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
        {/* Header Persona Selector */}
        <div className="bg-secondary border-b border-border p-4 flex gap-4 overflow-x-auto no-scrollbar">
          {PERSONAS.map(p => (
            <div 
              key={p.id} 
              onClick={() => handlePersonaSelect(p)}
              className={`flex items-center gap-3 p-2 pr-4 rounded-full cursor-pointer transition-colors whitespace-nowrap ${selectedPersona.id === p.id ? 'bg-primary/20 border border-primary/50' : 'hover:bg-secondary-foreground/5'}`}
            >
              <Avatar className="h-10 w-10 border border-primary/30">
                <AvatarImage src={p.avatar} />
                <AvatarFallback>{p.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className={`text-sm font-bold ${selectedPersona.id === p.id ? 'text-primary' : 'text-foreground'}`}>{p.name}</p>
                <p className="text-xs text-muted-foreground">{p.subject}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-6" ref={scrollRef}>
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex gap-3 max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                {msg.role === 'assistant' && (
                  <Avatar className="h-8 w-8 border border-primary/30 shrink-0">
                    <AvatarImage src={selectedPersona.avatar} />
                    <AvatarFallback><Bot className="h-4 w-4" /></AvatarFallback>
                  </Avatar>
                )}
                <div className={`p-4 rounded-2xl ${msg.role === 'user' ? 'bg-primary text-primary-foreground rounded-tr-sm' : 'bg-secondary text-foreground rounded-tl-sm'}`}>
                  <p className="whitespace-pre-wrap">{msg.content}</p>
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
                  <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <div className="w-2 h-2 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Input Area */}
        <div className="p-4 bg-background border-t border-border">
          <div className="flex items-center gap-2">
            <Input 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              placeholder="Ask your tutor anything..."
              className="flex-1 bg-secondary border-none"
              disabled={isTyping || state === "recording"}
            />
            <Button 
              variant="outline" 
              size="icon" 
              onClick={handleVoiceRecording}
              className={`shrink-0 transition-all ${state === 'recording' ? 'bg-primary/20 border-primary animate-pulse text-primary' : 'text-muted-foreground'}`}
            >
              {state === "recording" ? <SquareSquare className="h-5 w-5" /> : <Mic className="h-5 w-5" />}
            </Button>
            <Button onClick={handleSendMessage} disabled={!inputValue.trim() || isTyping} className="bg-primary text-primary-foreground shrink-0">
              {isTyping ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
            </Button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
