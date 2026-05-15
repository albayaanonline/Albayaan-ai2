import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGenerateStudyPlan } from "@workspace/api-client-react";
import { Loader2, Calendar, Clock, Target, CheckCircle2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AiStudyPlan() {
  const [subject, setSubject] = useState("");
  const [duration, setDuration] = useState("4");
  const [level, setLevel] = useState("Beginner");
  const [language, setLanguage] = useState("English");
  const [plan, setPlan] = useState<any>(null);
  const { toast } = useToast();

  const generatePlan = useGenerateStudyPlan();

  const handleGenerate = async () => {
    if (!subject) return;
    try {
      const res = await generatePlan.mutateAsync({
        data: {
          subject,
          durationWeeks: parseInt(duration),
          level,
          language
        }
      });
      setPlan(res);
    } catch (e) {
      toast({ title: "Failed to generate plan", variant: "destructive" });
    }
  };

  return (
    <DashboardLayout activePath="/ai-study-plan">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">AI Study Plan Generator</h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">Get a structured, week-by-week learning roadmap tailored to your goals and pace.</p>
        </div>

        <Card className="glass-card border-primary/20 max-w-3xl mx-auto">
          <CardContent className="p-6 md:p-8">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label>What do you want to learn?</Label>
                <Input placeholder="e.g. Advanced Arabic Grammar" value={subject} onChange={e => setSubject(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Duration (Weeks)</Label>
                <Select value={duration} onValueChange={setDuration}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="4">4 Weeks</SelectItem>
                    <SelectItem value="8">8 Weeks</SelectItem>
                    <SelectItem value="12">12 Weeks</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Current Level</Label>
                <Select value={level} onValueChange={setLevel}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Beginner">Beginner</SelectItem>
                    <SelectItem value="Intermediate">Intermediate</SelectItem>
                    <SelectItem value="Advanced">Advanced</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Preferred Language</Label>
                <Select value={language} onValueChange={setLanguage}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="English">English</SelectItem>
                    <SelectItem value="Arabic">Arabic</SelectItem>
                    <SelectItem value="Somali">Somali</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="mt-8">
              <Button size="lg" className="w-full bg-primary text-primary-foreground text-lg h-14" onClick={handleGenerate} disabled={generatePlan.isPending || !subject}>
                {generatePlan.isPending ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Crafting your roadmap...</> : "Generate My Study Plan"}
              </Button>
            </div>
          </CardContent>
        </Card>

        {plan && (
          <div className="space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="text-center space-y-2">
              <h2 className="text-3xl font-bold text-primary">{plan.title}</h2>
              <p className="text-xl text-muted-foreground">{plan.description}</p>
            </div>

            <div className="relative">
              {/* Timeline Line */}
              <div className="absolute left-8 top-8 bottom-8 w-1 bg-border hidden md:block" />

              <div className="space-y-6 relative z-10">
                {plan.weeks.map((week: any, i: number) => {
                  const progressPercentage = ((i + 1) / plan.weeks.length) * 100;
                  return (
                    <Card key={i} className="glass-card ml-0 md:ml-16 relative hover:border-primary/50 transition-colors">
                      {/* Timeline Dot */}
                      <div className="absolute -left-[3.25rem] top-6 w-8 h-8 rounded-full bg-background border-4 border-primary items-center justify-center text-xs font-bold hidden md:flex text-primary">
                        {i + 1}
                      </div>

                      <CardContent className="p-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between mb-4 gap-4">
                          <h3 className="text-2xl font-bold text-foreground">Week {week.weekNumber}: {week.theme}</h3>
                          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-sm font-medium">
                            <Clock className="h-4 w-4 text-primary" /> {week.estimatedHours} hours
                          </div>
                        </div>

                        <div className="mb-6">
                          <div className="h-1.5 w-full bg-secondary rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-gradient-to-r from-primary/50 to-primary rounded-full transition-all duration-1000" 
                              style={{ width: `${progressPercentage}%` }}
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <h4 className="flex items-center gap-2 font-semibold text-muted-foreground mb-3 uppercase tracking-wider text-sm">
                              <BookOpen className="h-4 w-4" /> Topics Covered
                            </h4>
                            <ul className="space-y-2">
                              {week.topics.map((t: string, j: number) => (
                                <li key={j} className="flex items-start gap-2">
                                  <div className="w-1.5 h-1.5 rounded-full bg-primary shrink-0 mt-2" />
                                  <span>{t}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <h4 className="flex items-center gap-2 font-semibold text-muted-foreground mb-3 uppercase tracking-wider text-sm">
                              <Target className="h-4 w-4" /> Weekly Goals
                            </h4>
                            <ul className="space-y-2">
                              {week.goals.map((g: string, j: number) => (
                                <li key={j} className="flex items-start gap-2">
                                  <CheckCircle2 className="h-4 w-4 text-green-500 shrink-0 mt-0.5" />
                                  <span>{g}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>
            
            <div className="flex justify-center pt-8">
              <Button size="lg" className="bg-primary text-primary-foreground font-bold px-8">
                Start Week 1
              </Button>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
