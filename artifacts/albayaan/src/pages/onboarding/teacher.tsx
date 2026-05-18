import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Star, ChevronRight, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useListTeachers } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function OnboardingTeacher() {
  const [, setLocation] = useLocation();
  const [selectedTeacherId, setSelectedTeacherId] = useState<number | null>(null);
  const { data: teachers, isLoading } = useListTeachers();

  const handleContinue = () => {
    if (!selectedTeacherId) return;
    
    // In a real app, we would update the user's preferred teacher here
    setLocation("/onboarding/method");
  };

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <div className="w-full max-w-5xl mx-auto px-4 py-8 flex-1 flex flex-col">
        <div className="mb-12">
          <Progress value={66} className="h-2 bg-secondary" />
          <div className="flex justify-between text-xs text-muted-foreground mt-2 font-medium">
            <span className="text-primary">Language</span>
            <span className="text-primary">Teacher</span>
            <span>Method</span>
          </div>
        </div>

        <div className="text-center mb-12">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.5 }}
            className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-6 text-primary"
          >
            <User className="w-8 h-8" />
          </motion.div>
          <motion.h1 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl font-bold mb-4"
          >
            Choose your first AI Teacher
          </motion.h1>
          <motion.p 
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-muted-foreground text-lg max-w-2xl mx-auto"
          >
            Each teacher has a distinct personality, teaching style, and expertise. You can always change later.
          </motion.p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {isLoading ? (
            Array(3).fill(0).map((_, i) => (
              <Skeleton key={i} className="h-[400px] rounded-2xl bg-card border border-border" />
            ))
          ) : teachers?.slice(0, 3).map((teacher, index) => {
            const isSelected = selectedTeacherId === teacher.id;
            return (
              <motion.div
                key={teacher.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.3 + index * 0.1 }}
                onClick={() => setSelectedTeacherId(teacher.id)}
                className="cursor-pointer h-full"
              >
                <Card className={`glass-card h-full transition-all duration-300 overflow-hidden ${isSelected ? 'border-primary ring-2 ring-primary/50 shadow-lg shadow-primary/20' : 'hover:border-primary/50'}`}>
                  <div className="h-56 relative overflow-hidden">
                    <img 
                      src={teacher.avatarUrl} 
                      alt={teacher.name} 
                      className={`w-full h-full object-cover transition-transform duration-500 ${isSelected ? 'scale-105' : ''}`}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent opacity-90" />
                    {isSelected && (
                      <div className="absolute top-4 right-4 bg-primary text-primary-foreground text-xs font-bold px-3 py-1 rounded-full shadow-lg">
                        Selected
                      </div>
                    )}
                  </div>
                  <CardContent className="p-6 relative -mt-6">
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-bold text-xl">{teacher.name}</h3>
                      <div className="flex items-center text-sm font-medium text-primary">
                        {teacher.rating} <Star className="w-4 h-4 ml-1 fill-current" />
                      </div>
                    </div>
                    <Badge className="bg-secondary text-secondary-foreground mb-4 border-none hover:bg-secondary">{teacher.subject}</Badge>
                    <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{teacher.bio}</p>
                    <div className="flex flex-wrap gap-2 mt-auto">
                      {teacher.languages.map((lang, i) => (
                        <span key={i} className="text-xs text-muted-foreground bg-background px-2 py-1 rounded-md border border-border">
                          {lang}
                        </span>
                      ))}
                    </div>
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
              onClick={handleContinue} 
              disabled={!selectedTeacherId}
              size="lg" 
              className="bg-primary text-primary-foreground hover:bg-primary/90 h-14 px-12 rounded-full text-lg shadow-lg shadow-primary/20 disabled:opacity-50"
            >
              Continue <ChevronRight className="ml-2 w-5 h-5" />
            </Button>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
