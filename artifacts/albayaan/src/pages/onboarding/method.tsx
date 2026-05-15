import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Video, Phone, PlaySquare, FileText, ChevronRight, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

const methods = [
  { 
    id: "video_call", 
    title: "Live Video Calls", 
    description: "Face-to-face interaction with your AI teacher. Best for highly interactive subjects and language practice.",
    icon: Video
  },
  { 
    id: "voice_call", 
    title: "Voice Only Calls", 
    description: "Audio conversations. Great for practicing speaking skills while on the go or multitasking.",
    icon: Phone
  },
  { 
    id: "video_lesson", 
    title: "Generated Video Lessons", 
    description: "Watch your AI teacher present tailored lessons. Learn at your own pace with visual aids.",
    icon: PlaySquare
  },
  { 
    id: "prepared_course", 
    title: "Structured Courses", 
    description: "Follow a step-by-step curriculum with assignments and quizzes graded by the AI.",
    icon: FileText
  }
];

export default function OnboardingMethod() {
  const [, setLocation] = useLocation();
  const [selectedMethod, setSelectedMethod] = useState<string>("video_call");

  const handleComplete = () => {
    // Update local storage and proceed to dashboard
    setLocation("/dashboard");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <div className="w-full max-w-4xl mx-auto px-4 py-8 flex-1 flex flex-col">
        <div className="mb-12">
          <Progress value={100} className="h-2 bg-secondary" />
          <div className="flex justify-between text-xs text-muted-foreground mt-2 font-medium">
            <span className="text-primary">Language</span>
            <span className="text-primary">Teacher</span>
            <span className="text-primary">Method</span>
          </div>
        </div>

        <div className="text-center mb-12">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 text-primary"
          >
            <Video className="w-8 h-8" />
          </motion.div>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl font-bold mb-4"
          >
            How do you prefer to learn?
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-muted-foreground text-lg max-w-2xl mx-auto"
          >
            You can mix and match these methods depending on the course.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-12">
          {methods.map((method, index) => {
            const isSelected = selectedMethod === method.id;
            const Icon = method.icon;
            
            return (
              <motion.div
                key={method.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                onClick={() => setSelectedMethod(method.id)}
                className="cursor-pointer h-full"
              >
                <Card className={`glass-card h-full transition-all duration-300 ${isSelected ? 'border-primary ring-1 ring-primary/50 bg-primary/5' : 'hover:border-primary/50'}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className={`p-3 rounded-xl ${isSelected ? 'bg-primary/20 text-primary' : 'bg-secondary text-muted-foreground'}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <div className={`w-6 h-6 rounded-full border flex items-center justify-center transition-colors ${isSelected ? 'border-primary bg-primary text-primary-foreground' : 'border-muted-foreground'}`}>
                        {isSelected && <Check className="w-4 h-4" />}
                      </div>
                    </div>
                    <h3 className="font-bold text-xl mb-2">{method.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">{method.description}</p>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <div className="mt-auto flex justify-center pb-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.8 }}
          >
            <Button 
              onClick={handleComplete} 
              size="lg" 
              className="bg-primary text-primary-foreground hover:bg-primary/90 h-14 px-12 rounded-full text-lg shadow-lg shadow-primary/20"
            >
              Start Learning
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
