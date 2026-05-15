import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useCheckHomework, useListHomeworkChecks } from "@workspace/api-client-react";
import { Loader2, CheckCircle2, XCircle, Award, History, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AiHomework() {
  const [subject, setSubject] = useState("English");
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState<any>(null);
  const { toast } = useToast();

  const checkHomework = useCheckHomework();
  const { data: pastChecks } = useListHomeworkChecks({ studentId: 1 });

  const handleCheck = async () => {
    if (!question || !answer) return;
    try {
      const res = await checkHomework.mutateAsync({
        data: { subject, question, answer }
      });
      setResult(res);
    } catch (e) {
      toast({ title: "Failed to check homework", variant: "destructive" });
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-500 stroke-green-500";
    if (score >= 70) return "text-primary stroke-primary";
    return "text-red-500 stroke-red-500";
  };

  return (
    <DashboardLayout activePath="/ai-homework">
      <div className="max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-3xl font-bold">AI Homework Checker</h1>
          <p className="text-muted-foreground">Get instant feedback, corrections, and scoring on your answers.</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="space-y-6">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Submit Your Work</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Subject</Label>
                  <Select value={subject} onValueChange={setSubject}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Quran">Quran / Tajweed</SelectItem>
                      <SelectItem value="Business">Business</SelectItem>
                      <SelectItem value="Programming">Programming</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>The Question / Prompt</Label>
                  <Textarea 
                    placeholder="Enter the assignment question here..." 
                    value={question} 
                    onChange={e => setQuestion(e.target.value)}
                    className="min-h-[100px] resize-y"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Your Answer</Label>
                  <Textarea 
                    placeholder="Type or paste your answer here..." 
                    value={answer} 
                    onChange={e => setAnswer(e.target.value)}
                    className="min-h-[200px] resize-y"
                  />
                </div>
                <Button className="w-full bg-primary text-primary-foreground h-12 text-lg font-medium" onClick={handleCheck} disabled={checkHomework.isPending || !question || !answer}>
                  {checkHomework.isPending ? <><Loader2 className="mr-2 h-5 w-5 animate-spin" /> Analyzing...</> : "Check My Work"}
                </Button>
              </CardContent>
            </Card>

            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg"><History className="h-5 w-5" /> Recent Checks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {pastChecks?.slice(0, 5).map(check => (
                    <div key={check.id} className="p-3 bg-secondary/50 rounded-lg flex items-center justify-between cursor-pointer hover:bg-secondary transition-colors" onClick={() => setResult(check)}>
                      <div className="overflow-hidden flex-1 mr-4">
                        <p className="text-sm font-medium truncate">{check.question}</p>
                        <p className="text-xs text-muted-foreground">{check.subject}</p>
                      </div>
                      <div className={`font-bold text-lg ${getScoreColor(check.score).split(' ')[0]}`}>
                        {check.score}%
                      </div>
                    </div>
                  ))}
                  {(!pastChecks || pastChecks.length === 0) && (
                    <p className="text-sm text-muted-foreground">No recent homework checks.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {checkHomework.isPending ? (
              <Card className="glass-card h-full min-h-[500px] flex items-center justify-center">
                <div className="text-center space-y-4">
                  <Loader2 className="h-12 w-12 text-primary animate-spin mx-auto" />
                  <p className="text-muted-foreground text-lg animate-pulse">AI is grading your work...</p>
                </div>
              </Card>
            ) : result ? (
              <Card className="glass-card h-full animate-in fade-in slide-in-from-right-8 duration-500">
                <CardHeader className="border-b border-border pb-6">
                  <div className="flex flex-col items-center justify-center text-center">
                    <div className="relative w-32 h-32 mb-4">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" className="text-secondary" />
                        <circle 
                          cx="50" cy="50" r="45" fill="none" stroke="currentColor" strokeWidth="8" 
                          strokeDasharray="282.7" 
                          strokeDashoffset={282.7 - (282.7 * result.score) / 100}
                          className={`${getScoreColor(result.score).split(' ')[1]} transition-all duration-1000`} 
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center flex-col">
                        <span className={`text-4xl font-bold ${getScoreColor(result.score).split(' ')[0]}`}>{result.score}</span>
                      </div>
                    </div>
                    <CardTitle className="text-2xl">Feedback Results</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-6 space-y-8">
                  <div>
                    <h3 className="text-lg font-bold mb-2 text-foreground">General Feedback</h3>
                    <p className="text-muted-foreground leading-relaxed">{result.feedback}</p>
                  </div>

                  {result.corrections && result.corrections.length > 0 && (
                    <div>
                      <h3 className="text-lg font-bold mb-3 flex items-center gap-2 text-red-400">
                        <XCircle className="h-5 w-5" /> Areas for Improvement
                      </h3>
                      <ul className="space-y-3">
                        {result.corrections.map((corr: string, i: number) => (
                          <li key={i} className="flex items-start gap-3 p-3 bg-red-500/10 border border-red-500/20 rounded-lg">
                            <span className="text-red-400 mt-0.5">•</span>
                            <span className="text-foreground">{corr}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {result.strengths && result.strengths.length > 0 && (
                    <div>
                      <h3 className="text-lg font-bold mb-3 flex items-center gap-2 text-green-400">
                        <Award className="h-5 w-5" /> What You Did Well
                      </h3>
                      <ul className="space-y-3">
                        {result.strengths.map((str: string, i: number) => (
                          <li key={i} className="flex items-start gap-3 p-3 bg-green-500/10 border border-green-500/20 rounded-lg">
                            <CheckCircle2 className="h-5 w-5 text-green-400 shrink-0" />
                            <span className="text-foreground">{str}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="glass-card h-full min-h-[500px] flex items-center justify-center border-dashed">
                <div className="text-center text-muted-foreground max-w-sm">
                  <CheckCircle2 className="h-12 w-12 mx-auto mb-4 opacity-20" />
                  <p>Submit your homework on the left to receive instant AI-powered grading and detailed feedback.</p>
                </div>
              </Card>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
