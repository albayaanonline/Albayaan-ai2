import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import { Mic, MicOff, Video, VideoOff, MonitorUp, MessageSquare, PhoneOff, Settings, Hand, Maximize, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";

export default function Classroom() {
  const [micOn, setMicOn] = useState(true);
  const [cameraOn, setCameraOn] = useState(true);
  const [showChat, setShowChat] = useState(false);
  const [messages, setMessages] = useState([
    { id: 1, sender: "Teacher", text: "Welcome to class! Today we'll be discussing advanced topics.", time: "14:00", isTeacher: true },
    { id: 2, sender: "You", text: "Assalamu alaikum, I'm ready.", time: "14:02", isTeacher: false }
  ]);
  const [newMessage, setNewMessage] = useState("");
  const [caption, setCaption] = useState("Welcome to class! Today we'll be discussing advanced topics.");

  // Simulate captions changing
  useEffect(() => {
    const texts = [
      "Let's review the assignment from yesterday.",
      "The key concept here is understanding the context.",
      "Please repeat after me...",
      "Excellent pronunciation, well done!",
      "Any questions about this specific grammatical rule?"
    ];
    let i = 0;
    const interval = setInterval(() => {
      setCaption(texts[i]);
      i = (i + 1) % texts.length;
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const sendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setMessages([...messages, { 
      id: Date.now(), 
      sender: "You", 
      text: newMessage, 
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }), 
      isTeacher: false 
    }]);
    setNewMessage("");
  };

  return (
    <div className="h-screen w-full bg-background flex flex-col overflow-hidden">
      {/* Header */}
      <header className="h-14 bg-card border-b border-border flex items-center justify-between px-4 z-10 shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/dashboard">
            <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground">
              <span className="sr-only">Back</span>
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="m15 18-6-6 6-6"/></svg>
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <div className="h-2 w-2 rounded-full bg-red-500 animate-pulse" />
            <span className="font-semibold text-sm">Advanced English • 14:05</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="icon" className="text-muted-foreground">
            <Settings className="h-5 w-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-muted-foreground">
            <Maximize className="h-5 w-5" />
          </Button>
        </div>
      </header>

      {/* Main Workspace */}
      <div className="flex-1 flex overflow-hidden relative">
        
        {/* Video Area */}
        <div className="flex-1 flex flex-col relative p-4 gap-4 overflow-hidden">
          
          {/* Main Video (Teacher) */}
          <div className="flex-1 bg-black rounded-2xl overflow-hidden relative border border-border/50 shadow-2xl flex items-center justify-center">
            {/* Using image as video placeholder */}
            <img 
              src="/images/teacher-english.png" 
              alt="Teacher Video" 
              className="w-full h-full object-cover"
            />
            
            <div className="absolute top-4 left-4 bg-background/60 backdrop-blur-md px-3 py-1.5 rounded-full text-xs font-medium flex items-center gap-2 border border-white/10">
              <span className="h-2 w-2 rounded-full bg-green-500" />
              Sarah Collins (AI)
            </div>
            
            {/* Captions */}
            <div className="absolute bottom-6 left-0 right-0 flex justify-center px-4 pointer-events-none">
              <motion.div 
                key={caption}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-black/70 backdrop-blur-sm text-white px-6 py-3 rounded-xl border border-white/10 max-w-3xl text-center shadow-lg"
              >
                <p className="text-lg md:text-xl font-medium tracking-wide">{caption}</p>
              </motion.div>
            </div>
          </div>
          
          {/* Self View Floating (Picture in Picture) */}
          <div className="absolute top-8 right-8 w-48 aspect-video bg-card rounded-xl border-2 border-primary overflow-hidden shadow-2xl z-20">
            {cameraOn ? (
              <div className="w-full h-full bg-muted flex items-center justify-center">
                <User className="h-12 w-12 text-muted-foreground" />
                <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[10px] font-medium text-white">You</div>
              </div>
            ) : (
              <div className="w-full h-full bg-secondary flex items-center justify-center flex-col">
                <div className="h-12 w-12 rounded-full bg-background flex items-center justify-center mb-2">
                  <User className="h-6 w-6 text-muted-foreground" />
                </div>
                <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-0.5 rounded text-[10px] font-medium text-white">Camera Off</div>
              </div>
            )}
          </div>
        </div>

        {/* Chat Sidebar */}
        <AnimatePresence>
          {showChat && (
            <motion.div 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 320, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="border-l border-border bg-card flex flex-col shrink-0 z-10"
            >
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h3 className="font-semibold flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 text-primary" /> Class Chat
                </h3>
                <Button variant="ghost" size="icon" onClick={() => setShowChat(false)} className="h-8 w-8">
                  <X className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map((msg) => (
                  <div key={msg.id} className={`flex flex-col ${msg.isTeacher ? 'items-start' : 'items-end'}`}>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-medium text-muted-foreground">{msg.sender}</span>
                      <span className="text-[10px] text-muted-foreground/60">{msg.time}</span>
                    </div>
                    <div className={`px-4 py-2 rounded-2xl max-w-[85%] text-sm ${
                      msg.isTeacher 
                        ? 'bg-secondary text-foreground rounded-tl-sm' 
                        : 'bg-primary text-primary-foreground rounded-tr-sm'
                    }`}>
                      {msg.text}
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="p-4 border-t border-border bg-background/50">
                <form onSubmit={sendMessage} className="flex gap-2">
                  <Input 
                    placeholder="Type a message..." 
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    className="bg-card border-border focus-visible:ring-primary h-10"
                  />
                  <Button type="submit" size="icon" className="bg-primary text-primary-foreground hover:bg-primary/90 h-10 w-10 shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>
                  </Button>
                </form>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Control Bar */}
      <div className="h-20 bg-card border-t border-border flex items-center justify-center px-6 gap-3 shrink-0 z-20">
        <Button 
          variant="outline" 
          size="icon" 
          onClick={() => setMicOn(!micOn)}
          className={`h-12 w-12 rounded-full border-border ${!micOn ? 'bg-destructive/20 text-destructive border-destructive/50 hover:bg-destructive/30 hover:text-destructive' : 'bg-secondary text-foreground hover:bg-secondary/80'}`}
        >
          {micOn ? <Mic className="h-5 w-5" /> : <MicOff className="h-5 w-5" />}
        </Button>
        
        <Button 
          variant="outline" 
          size="icon" 
          onClick={() => setCameraOn(!cameraOn)}
          className={`h-12 w-12 rounded-full border-border ${!cameraOn ? 'bg-destructive/20 text-destructive border-destructive/50 hover:bg-destructive/30 hover:text-destructive' : 'bg-secondary text-foreground hover:bg-secondary/80'}`}
        >
          {cameraOn ? <Video className="h-5 w-5" /> : <VideoOff className="h-5 w-5" />}
        </Button>
        
        <Button 
          variant="outline" 
          size="icon" 
          className="h-12 w-12 rounded-full bg-secondary text-foreground border-border hover:bg-secondary/80 hidden sm:flex"
        >
          <MonitorUp className="h-5 w-5" />
        </Button>
        
        <Button 
          variant="outline" 
          size="icon" 
          className="h-12 w-12 rounded-full bg-secondary text-foreground border-border hover:bg-secondary/80 hidden sm:flex"
        >
          <Hand className="h-5 w-5" />
        </Button>
        
        <Button 
          variant="outline" 
          size="icon" 
          onClick={() => setShowChat(!showChat)}
          className={`h-12 w-12 rounded-full border-border ${showChat ? 'bg-primary/20 text-primary border-primary/50' : 'bg-secondary text-foreground'} hover:bg-secondary/80`}
        >
          <MessageSquare className="h-5 w-5" />
        </Button>
        
        <div className="w-px h-8 bg-border mx-2" />
        
        <Link href="/dashboard">
          <Button 
            className="h-12 px-6 rounded-full bg-destructive text-destructive-foreground hover:bg-destructive/90 font-medium"
          >
            <PhoneOff className="h-5 w-5 mr-2" /> End Class
          </Button>
        </Link>
      </div>
    </div>
  );
}
