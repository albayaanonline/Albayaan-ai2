import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useGenerateAiLesson, useListAiLessons, useGenerateAiQuiz } from "@workspace/api-client-react";
import { Loader2, BookOpen, CheckCircle, CheckCircle2, ChevronRight, Save, PlayCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

export default function AiLessons() {
  const [topic, setTopic] = useState("");
  const [subject, setSubject] = useState("English");
  const [language, setLanguage] = useState("English");
  const [level, setLevel] = useState("Intermediate");
  const [generatedLesson, setGeneratedLesson] = useState<any>(null);
  const [quizData, setQuizData] = useState<any>(null);
  const [quizAnswers, setQuizAnswers] = useState<Record<number, string>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const { toast } = useToast();

  const generateLesson = useGenerateAiLesson();
  const generateQuiz = useGenerateAiQuiz();
  const { data: pastLessons } = useListAiLessons({ studentId: 1 });

  const handleGenerate = async () => {
    if (!topic) return;
    try {
      const res = await generateLesson.mutateAsync({
        data: {
          topic,
          subject,
          language,
          level,
          teacherPersona: subject === "English" ? "Aisha" : subject === "Quran" ? "Sheikh Omar" : "Tutor"
        }
      });
      setGeneratedLesson(res);
      setQuizData(null);
      setQuizSubmitted(false);
      setQuizAnswers({});
    } catch (e) {
      toast({ title: "Failed to generate lesson", variant: "destructive" });
    }
  };

  const handleGenerateQuiz = async () => {
    if (!generatedLesson) return;
    try {
      const res = await generateQuiz.mutateAsync({
        data: { lessonId: generatedLesson.id }
      });
      setQuizData(res);
    } catch (e) {
      toast({ title: "Failed to generate quiz", variant: "destructive" });
    }
  };

  const handleSaveToDashboard = () => {
    toast({ title: "Saved to Dashboard", description: "You can access this lesson later." });
  };

  return (
    <DashboardLayout activePath="/ai-lessons">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">AI Lesson Generator</h1>
          <p className="text-muted-foreground">Instantly create customized lessons on any topic.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Panel: Form & History */}
          <div className="lg:col-span-4 space-y-6">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Lesson Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>Topic</Label>
                  <Input placeholder="e.g., Business negotiations" value={topic} onChange={e => setTopic(e.target.value)} />
                </div>
                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Select value={subject} onValueChange={setSubject}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Quran">Quran</SelectItem>
                      <SelectItem value="Business">Business</SelectItem>
                      <SelectItem value="Programming">Programming</SelectItem>
                      <SelectItem value="Design">Design</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Language</Label>
                  <Select value={language} onValueChange={setLanguage}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Somali">Somali</SelectItem>
                      <SelectItem value="Arabic">Arabic</SelectItem>
                      <SelectItem value="French">French</SelectItem>
                      <SelectItem value="Swahili">Swahili</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Level</Label>
                  <Select value={level} onValueChange={setLevel}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Beginner">Beginner</SelectItem>
                      <SelectItem value="Intermediate">Intermediate</SelectItem>
                      <SelectItem value="Advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button className="w-full bg-primary text-primary-foreground" onClick={handleGenerate} disabled={generateLesson.isPending || !topic}>
                  {generateLesson.isPending ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating...</> : "Generate Lesson"}
                </Button>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-sm">Recent Lessons</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {pastLessons?.slice(0, 5).map(l => (
                    <div key={l.id} className="flex items-center gap-2 p-2 hover:bg-secondary rounded-lg cursor-pointer transition-colors text-sm" onClick={() => setGeneratedLesson(l)}>
                      <BookOpen className="h-4 w-4 text-primary" />
                      <span className="truncate">{l.topic}</span>
                    </div>
                  ))}
                  {(!pastLessons || pastLessons.length === 0) && (
                    <p className="text-xs text-muted-foreground">No recent lessons.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Panel: Rendered Lesson */}
          <div className="lg:col-span-8">
            {generateLesson.isPending ? (
              <div className="flex flex-col items-center justify-center h-64 bg-card rounded-xl border border-border">
                <Loader2 className="h-10 w-10 text-primary animate-spin mb-4" />
                <p className="text-muted-foreground animate-pulse">Crafting your personalized lesson...</p>
              </div>
            ) : generatedLesson ? (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4">
                <Card className="glass-card border-primary/20">
                  <CardHeader className="bg-primary/5 border-b border-primary/10">
                    <CardTitle className="text-2xl text-primary">{generatedLesson.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-6 space-y-6">
                    <div className="p-4 bg-secondary/50 rounded-xl border-l-4 border-primary">
                      <p className="font-medium text-foreground">{generatedLesson.summary}</p>
                    </div>
                    
                    <div className="prose prose-invert max-w-none text-foreground prose-headings:text-primary">
                      <div dangerouslySetInnerHTML={{ __html: generatedLesson.content.replace(/\n/g, '<br/>') }} />
                    </div>

                    <div className="pt-4 border-t border-border">
                      <h4 className="font-bold text-lg mb-3">Key Takeaways</h4>
                      <ul className="space-y-2">
                        {generatedLesson.keyPoints?.map((point: string, i: number) => (
                          <li key={i} className="flex items-start gap-2">
                            <CheckCircle2 className="h-5 w-5 text-green-500 shrink-0 mt-0.5" />
                            <span>{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex gap-4 pt-4">
                      <Button onClick={handleSaveToDashboard} variant="outline" className="border-primary/50 text-primary hover:bg-primary/10">
                        <Save className="mr-2 h-4 w-4" /> Save to Dashboard
                      </Button>
                      <Button onClick={handleGenerateQuiz} disabled={generateQuiz.isPending} className="bg-primary text-primary-foreground">
                        {generateQuiz.isPending ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlayCircle className="mr-2 h-4 w-4" />}
                        Generate Quiz
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {quizData && (
                  <Card className="glass-card border-blue-500/20 mt-8">
                    <CardHeader className="bg-blue-500/5 border-b border-blue-500/10">
                      <CardTitle className="text-xl text-blue-400">Knowledge Check</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-6 space-y-8">
                      {quizData.questions.map((q: any, i: number) => (
                        <div key={i} className="space-y-4">
                          <p className="font-medium text-lg">{i + 1}. {q.question}</p>
                          <RadioGroup 
                            value={quizAnswers[i]} 
                            onValueChange={(val) => setQuizAnswers(prev => ({...prev, [i]: val}))}
                            disabled={quizSubmitted}
                            className="space-y-2"
                          >
                            {q.options.map((opt: string, j: number) => {
                              const isCorrect = quizSubmitted && opt === q.correctAnswer;
                              const isWrong = quizSubmitted && quizAnswers[i] === opt && opt !== q.correctAnswer;
                              return (
                                <div key={j} className={`flex items-center space-x-2 border p-3 rounded-lg ${isCorrect ? 'border-green-500 bg-green-500/10' : isWrong ? 'border-red-500 bg-red-500/10' : 'border-border'}`}>
                                  <RadioGroupItem value={opt} id={`q${i}-opt${j}`} />
                                  <Label htmlFor={`q${i}-opt${j}`} className="flex-1 cursor-pointer">{opt}</Label>
                                </div>
                              );
                            })}
                          </RadioGroup>
                          {quizSubmitted && (
                            <div className="p-3 bg-secondary rounded-lg text-sm text-muted-foreground border-l-2 border-primary">
                              <strong>Explanation:</strong> {q.explanation}
                            </div>
                          )}
                        </div>
                      ))}
                      {!quizSubmitted && (
                        <Button className="w-full bg-blue-500 hover:bg-blue-600 text-white" onClick={() => setQuizSubmitted(true)}>
                          Submit Answers
                        </Button>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>
            ) : (
              <div className="flex items-center justify-center h-64 bg-card/50 rounded-xl border border-dashed border-border text-muted-foreground">
                <p>Fill out the form on the left to generate a lesson.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
