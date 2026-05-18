import { useState } from "react";
import { motion } from "framer-motion";
import { Search, Star, Languages, GraduationCap, PlayCircle, Phone, MessageSquare } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useListTeachers } from "@workspace/api-client-react";

export default function Teachers() {
  const [searchQuery, setSearchQuery] = useState("");
  const { data: teachers, isLoading } = useListTeachers();

  const filteredTeachers = teachers?.filter(teacher => 
    teacher.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    teacher.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
    teacher.languages.some(l => l.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <DashboardLayout activePath="/teachers">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">Our AI Teachers</h1>
            <p className="text-muted-foreground">Meet the brilliant minds behind Albayaan Online</p>
          </div>
          
          <div className="w-full md:w-72 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search by name, subject, language..." 
              className="pl-9 bg-card border-border focus-visible:ring-primary"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
          {isLoading ? (
            Array(6).fill(0).map((_, i) => (
              <Card key={i} className="glass-card overflow-hidden">
                <Skeleton className="h-64 w-full bg-secondary" />
                <CardContent className="p-6">
                  <Skeleton className="h-8 w-1/2 mb-2 bg-secondary" />
                  <Skeleton className="h-4 w-1/3 mb-4 bg-secondary" />
                  <Skeleton className="h-16 w-full mb-4 bg-secondary" />
                  <div className="flex gap-2 mb-4">
                    <Skeleton className="h-6 w-16 bg-secondary" />
                    <Skeleton className="h-6 w-16 bg-secondary" />
                  </div>
                  <Skeleton className="h-10 w-full bg-secondary" />
                </CardContent>
              </Card>
            ))
          ) : filteredTeachers?.map((teacher, index) => (
            <motion.div
              key={teacher.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
            >
              <Card className="glass-card overflow-hidden h-full flex flex-col group hover:border-primary/50 transition-colors">
                <div className="relative h-64 overflow-hidden bg-secondary">
                  <img 
                    src={teacher.avatarUrl} 
                    alt={teacher.name} 
                    className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-90" />
                  
                  <div className="absolute top-4 right-4 bg-background/80 backdrop-blur px-2.5 py-1 rounded-full border border-border flex items-center shadow-lg">
                    <Star className="w-3.5 h-3.5 text-primary mr-1.5 fill-current" />
                    <span className="text-sm font-bold">{teacher.rating}</span>
                    <span className="text-xs text-muted-foreground ml-1">({teacher.reviewCount || '120+'})</span>
                  </div>
                  
                  <div className="absolute bottom-4 left-4 right-4">
                    <h3 className="text-2xl font-bold text-foreground mb-1">{teacher.name}</h3>
                    <p className="text-primary font-medium">{teacher.subject}</p>
                  </div>
                </div>
                
                <CardContent className="p-6 flex-1 flex flex-col">
                  <div className="flex flex-wrap gap-2 mb-4">
                    <Badge variant="outline" className="bg-secondary/50 border-border text-muted-foreground text-xs font-normal">
                      <GraduationCap className="w-3 h-3 mr-1" /> {teacher.experience}
                    </Badge>
                    <Badge variant="outline" className="bg-secondary/50 border-border text-muted-foreground text-xs font-normal">
                      <Languages className="w-3 h-3 mr-1" /> {teacher.languages.join(", ")}
                    </Badge>
                  </div>
                  
                  <p className="text-sm text-muted-foreground mb-6 line-clamp-3 flex-1">
                    {teacher.bio}
                  </p>
                  
                  <div className="border-t border-border pt-4 mt-auto">
                    <p className="text-xs text-muted-foreground mb-3 font-medium uppercase tracking-wider">Available Methods</p>
                    <div className="flex gap-3 mb-5">
                      {teacher.learningMethods.includes('video_call') && (
                        <div className="bg-secondary p-2 rounded-md text-foreground tooltip-trigger" title="Video Calls">
                          <PlayCircle className="w-4 h-4" />
                        </div>
                      )}
                      {teacher.learningMethods.includes('voice_call') && (
                        <div className="bg-secondary p-2 rounded-md text-foreground" title="Voice Calls">
                          <Phone className="w-4 h-4" />
                        </div>
                      )}
                      {teacher.learningMethods.includes('video_lesson') && (
                        <div className="bg-secondary p-2 rounded-md text-foreground" title="Video Lessons">
                          <Video className="w-4 h-4" />
                        </div>
                      )}
                      <div className="bg-secondary p-2 rounded-md text-foreground" title="Chat Support">
                        <MessageSquare className="w-4 h-4" />
                      </div>
                    </div>
                    
                    <Button className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                      Book Session
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
