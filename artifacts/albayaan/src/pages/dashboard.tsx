import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { Play, Trophy, Medal, Award, Calendar, BookOpen, Clock, Activity, ArrowRight, User, Bot, Sparkles, Target, CheckCircle } from "lucide-react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { useGetStudentDashboard, useGetRecentActivity, useGetLeaderboard, useListAiLessons } from "@workspace/api-client-react";

export default function Dashboard() {
  const [userId, setUserId] = useState<number>(1);
  
  useEffect(() => {
    const userStr = localStorage.getItem("albayaan_user");
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        setUserId(user.id || 1);
      } catch (e) {
        console.error(e);
      }
    }
  }, []);

  const { data: dashboard, isLoading: isLoadingDashboard } = useGetStudentDashboard(userId);
  const { data: activities, isLoading: isLoadingActivities } = useGetRecentActivity();
  const { data: leaderboard, isLoading: isLoadingLeaderboard } = useGetLeaderboard();
  const { data: recentAiLessons } = useListAiLessons({ studentId: userId });

  return (
    <DashboardLayout activePath="/dashboard">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Welcome Section */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Welcome back, {dashboard?.student?.name?.split(' ')[0] || 'Student'}!</h1>
            <p className="text-muted-foreground">You have 2 sessions scheduled for today.</p>
          </div>
          <Link href="/classroom">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90 font-medium shadow-lg shadow-primary/20">
              <Play className="h-4 w-4 mr-2" /> Join Next Class
            </Button>
          </Link>
        </div>

        {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {isLoadingDashboard ? (
            Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl bg-card border border-border" />)
          ) : (
            <>
              <Card className="glass-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/20 text-primary rounded-xl">
                      <Trophy className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total XP</p>
                      <h3 className="text-2xl font-bold text-foreground">{dashboard?.xp || 0}</h3>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="glass-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-orange-500/20 text-orange-500 rounded-xl">
                      <Activity className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Day Streak</p>
                      <h3 className="text-2xl font-bold text-foreground">{dashboard?.streak || 0}</h3>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="glass-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-500/20 text-blue-500 rounded-xl">
                      <BookOpen className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Enrolled</p>
                      <h3 className="text-2xl font-bold text-foreground">{dashboard?.enrolledCourses || 0}</h3>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="glass-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-green-500/20 text-green-500 rounded-xl">
                      <Award className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Certificates</p>
                      <h3 className="text-2xl font-bold text-foreground">{dashboard?.certificates || 0}</h3>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* AI Features Quick Access */}
        <div>
          <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Sparkles className="h-5 w-5 text-primary" /> AI Learning Suite</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Link href="/ai-tutor">
              <Card className="glass-card hover:border-primary/50 transition-colors cursor-pointer h-full group">
                <CardContent className="p-6 flex flex-col h-full">
                  <Bot className="h-8 w-8 text-primary mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="font-bold text-lg mb-2">AI Tutor</h3>
                  <p className="text-sm text-muted-foreground flex-1 mb-4">Chat and speak with AI language and Quran tutors.</p>
                  <Button variant="outline" className="w-full border-primary/20 text-primary">Launch Tutor</Button>
                </CardContent>
              </Card>
            </Link>
            <Link href="/ai-lessons">
              <Card className="glass-card hover:border-primary/50 transition-colors cursor-pointer h-full group">
                <CardContent className="p-6 flex flex-col h-full">
                  <BookOpen className="h-8 w-8 text-blue-500 mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="font-bold text-lg mb-2">Lesson Generator</h3>
                  <p className="text-sm text-muted-foreground flex-1 mb-4">Create instant, custom lessons and quizzes on any topic.</p>
                  <Button variant="outline" className="w-full border-blue-500/20 text-blue-500">Create Lesson</Button>
                </CardContent>
              </Card>
            </Link>
            <Link href="/ai-study-plan">
              <Card className="glass-card hover:border-primary/50 transition-colors cursor-pointer h-full group">
                <CardContent className="p-6 flex flex-col h-full">
                  <Target className="h-8 w-8 text-green-500 mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="font-bold text-lg mb-2">Study Plan</h3>
                  <p className="text-sm text-muted-foreground flex-1 mb-4">Generate week-by-week learning roadmaps.</p>
                  <Button variant="outline" className="w-full border-green-500/20 text-green-500">View Planner</Button>
                </CardContent>
              </Card>
            </Link>
            <Link href="/ai-homework">
              <Card className="glass-card hover:border-primary/50 transition-colors cursor-pointer h-full group">
                <CardContent className="p-6 flex flex-col h-full">
                  <CheckCircle className="h-8 w-8 text-orange-500 mb-4 group-hover:scale-110 transition-transform" />
                  <h3 className="font-bold text-lg mb-2">Homework Checker</h3>
                  <p className="text-sm text-muted-foreground flex-1 mb-4">Get instant grading and feedback on assignments.</p>
                  <Button variant="outline" className="w-full border-orange-500/20 text-orange-500">Check Work</Button>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-8">
            {/* Continue Learning */}
            <Card className="glass-card border-primary/30">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Play className="h-5 w-5 text-primary" /> Continue Learning
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-col sm:flex-row gap-6 items-center">
                  <img src="/images/course-language.png" alt="Course" className="w-full sm:w-48 h-32 object-cover rounded-lg" />
                  <div className="flex-1 w-full">
                    <h3 className="text-xl font-bold mb-1">Advanced English Conversation</h3>
                    <p className="text-sm text-muted-foreground mb-4">Teacher: Sarah Collins</p>
                    
                    <div className="flex justify-between text-xs mb-2">
                      <span className="text-primary font-medium">Lesson 4: Business Idioms</span>
                      <span>65%</span>
                    </div>
                    <Progress value={65} className="h-2 bg-secondary" />
                    
                    <div className="mt-4 flex gap-3">
                      <Link href="/classroom">
                        <Button size="sm" className="bg-primary text-primary-foreground hover:bg-primary/90">Resume</Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Sessions */}
            <Card className="glass-card">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg">Upcoming Sessions</CardTitle>
                <Button variant="ghost" size="sm" className="text-primary">View Calendar</Button>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[1, 2].map((i) => (
                    <div key={i} className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 border border-border hover:border-primary/30 transition-colors">
                      <div className="bg-background border border-border rounded-lg p-2 text-center min-w-[60px]">
                        <p className="text-xs text-muted-foreground uppercase">Today</p>
                        <p className="font-bold text-lg text-primary">{i === 1 ? '14:00' : '16:30'}</p>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">
                          {i === 1 ? 'Quran Recitation Practice' : 'Intro to Python'}
                        </h4>
                        <div className="flex items-center text-xs text-muted-foreground mt-1 gap-4">
                          <span className="flex items-center gap-1"><User className="h-3 w-3" /> {i === 1 ? 'Sheikh Abdullah' : 'Elena R.'}</span>
                          <span className="flex items-center gap-1"><Clock className="h-3 w-3" /> 45 mins</span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="border-primary/50 text-primary hover:bg-primary/10">
                        Join
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent AI Lessons */}
            <Card className="glass-card border-blue-500/20">
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-blue-500" /> Recent AI Lessons
                </CardTitle>
                <Link href="/ai-lessons"><Button variant="ghost" size="sm" className="text-blue-500">View All</Button></Link>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentAiLessons?.slice(0, 3).map((lesson) => (
                    <div key={lesson.id} className="flex items-center gap-4 p-4 rounded-xl bg-secondary/50 border border-border hover:border-blue-500/30 transition-colors">
                      <div className="bg-background border border-border rounded-lg p-3 text-center">
                        <BookOpen className="h-5 w-5 text-blue-500" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">{lesson.topic}</h4>
                        <div className="flex items-center text-xs text-muted-foreground mt-1 gap-4">
                          <span>{lesson.subject}</span>
                          <span>•</span>
                          <span>{lesson.level}</span>
                        </div>
                      </div>
                      <Link href={`/ai-lessons?id=${lesson.id}`}>
                        <Button variant="outline" size="sm" className="border-blue-500/50 text-blue-500 hover:bg-blue-500/10">
                          Review
                        </Button>
                      </Link>
                    </div>
                  ))}
                  {(!recentAiLessons || recentAiLessons.length === 0) && (
                    <p className="text-sm text-muted-foreground text-center py-4">No AI lessons generated yet. Try generating one!</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-8">
            {/* Leaderboard */}
            <Card className="glass-card overflow-hidden">
              <div className="bg-gradient-to-r from-primary/20 to-transparent p-4 border-b border-border flex items-center justify-between">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Medal className="h-5 w-5 text-primary" /> Leaderboard
                </CardTitle>
                <span className="text-xs font-medium text-primary">Your Rank: #{dashboard?.rank || '-'}</span>
              </div>
              <CardContent className="p-0">
                <div className="divide-y divide-border">
                  {isLoadingLeaderboard ? (
                    Array(5).fill(0).map((_, i) => <div key={i} className="p-4 h-16" />)
                  ) : leaderboard?.slice(0, 5).map((entry, index) => (
                    <div key={entry.studentId} className={`flex items-center gap-3 p-4 ${entry.studentId === userId ? 'bg-primary/10' : ''}`}>
                      <div className={`w-6 text-center font-bold ${index === 0 ? 'text-yellow-500' : index === 1 ? 'text-gray-400' : index === 2 ? 'text-amber-700' : 'text-muted-foreground'}`}>
                        {index + 1}
                      </div>
                      <Avatar className="h-8 w-8 border border-primary/20">
                        <AvatarFallback>{entry.studentName.substring(0, 2).toUpperCase()}</AvatarFallback>
                      </Avatar>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-foreground truncate">{entry.studentName}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-primary">{entry.xp} XP</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card className="glass-card">
              <CardHeader className="pb-2">
                <CardTitle className="text-lg text-foreground">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {isLoadingActivities ? (
                    Array(3).fill(0).map((_, i) => <Skeleton key={i} className="h-12 w-full bg-card" />)
                  ) : activities?.slice(0, 4).map((activity) => (
                    <div key={activity.id} className="flex gap-3 relative before:absolute before:left-3.5 before:top-8 before:bottom-[-16px] before:w-px before:bg-border last:before:hidden">
                      <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center shrink-0 z-10 border border-border">
                        {activity.type === 'lesson_completed' && <Play className="h-3 w-3 text-primary" />}
                        {activity.type === 'achievement' && <Trophy className="h-3 w-3 text-yellow-500" />}
                        {activity.type === 'enrollment' && <BookOpen className="h-3 w-3 text-blue-500" />}
                        {(!['lesson_completed', 'achievement', 'enrollment'].includes(activity.type)) && <Activity className="h-3 w-3 text-muted-foreground" />}
                      </div>
                      <div className="pb-4">
                        <p className="text-sm text-foreground">{activity.message}</p>
                        <p className="text-xs text-muted-foreground mt-1">2 hours ago</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
