import { useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Users, BookOpen, CreditCard, Video, Activity, Sparkles, Target, CheckCircle } from "lucide-react";
import { useGetAdminStats, useListStudents, useListAiLessons, useListHomeworkChecks } from "@workspace/api-client-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  LineChart, Line
} from 'recharts';

const mockRevenueData = [
  { name: 'Jan', value: 4000 },
  { name: 'Feb', value: 3000 },
  { name: 'Mar', value: 2000 },
  { name: 'Apr', value: 2780 },
  { name: 'May', value: 1890 },
  { name: 'Jun', value: 2390 },
  { name: 'Jul', value: 3490 },
];

const mockSessionsData = [
  { name: 'Mon', sessions: 120 },
  { name: 'Tue', sessions: 150 },
  { name: 'Wed', sessions: 180 },
  { name: 'Thu', sessions: 190 },
  { name: 'Fri', sessions: 220 },
  { name: 'Sat', sessions: 310 },
  { name: 'Sun', sessions: 280 },
];

export default function Admin() {
  const { data: stats, isLoading: isLoadingStats } = useGetAdminStats();
  const { data: students, isLoading: isLoadingStudents } = useListStudents();
  const { data: aiLessons, isLoading: isLoadingAiLessons } = useListAiLessons();
  const { data: homeworkChecks, isLoading: isLoadingHomeworkChecks } = useListHomeworkChecks();
  
  return (
    <DashboardLayout activePath="/admin">
      <div className="max-w-7xl mx-auto space-y-8">
        <div>
          <h1 className="text-3xl font-bold text-foreground mb-2">Admin Dashboard</h1>
          <p className="text-muted-foreground">Platform overview and management</p>
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="bg-secondary">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="ai-activity" className="flex items-center gap-2"><Sparkles className="h-4 w-4 text-primary" /> AI Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-8">
            {/* Stats Row */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {isLoadingStats ? (
            Array(4).fill(0).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl bg-card border border-border" />)
          ) : (
            <>
              <Card className="glass-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-blue-500/20 text-blue-500 rounded-xl">
                      <Users className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Total Students</p>
                      <h3 className="text-2xl font-bold text-foreground">{stats?.totalStudents || 1245}</h3>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="glass-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-primary/20 text-primary rounded-xl">
                      <CreditCard className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Monthly Revenue</p>
                      <h3 className="text-2xl font-bold text-foreground">${stats?.totalRevenue || 45200}</h3>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="glass-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-green-500/20 text-green-500 rounded-xl">
                      <BookOpen className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Active Courses</p>
                      <h3 className="text-2xl font-bold text-foreground">{stats?.totalCourses || 42}</h3>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="glass-card">
                <CardContent className="p-6">
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-orange-500/20 text-orange-500 rounded-xl">
                      <Video className="h-6 w-6" />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-muted-foreground">Sessions Today</p>
                      <h3 className="text-2xl font-bold text-foreground">{stats?.sessionsThisMonth ? Math.round(stats.sessionsThisMonth / 30) : 185}</h3>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg">Revenue Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockRevenueData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(value) => `$${value}`} />
                    <RechartsTooltip 
                      cursor={{ fill: 'hsl(var(--secondary))' }}
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    />
                    <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg">Weekly Sessions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mockSessionsData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                    <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <RechartsTooltip 
                      contentStyle={{ backgroundColor: 'hsl(var(--card))', borderColor: 'hsl(var(--border))', borderRadius: '8px' }}
                    />
                    <Line type="monotone" dataKey="sessions" stroke="hsl(var(--primary))" strokeWidth={3} dot={{ r: 4, fill: 'hsl(var(--primary))' }} activeDot={{ r: 6 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Student Table */}
        <Card className="glass-card">
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg">Recent Students</CardTitle>
            <Button variant="outline" size="sm" className="border-primary/50 text-primary">View All</Button>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="text-xs text-muted-foreground uppercase bg-secondary/50">
                  <tr>
                    <th className="px-4 py-3 font-medium rounded-tl-lg">Student</th>
                    <th className="px-4 py-3 font-medium">Plan</th>
                    <th className="px-4 py-3 font-medium">Joined</th>
                    <th className="px-4 py-3 font-medium">Language</th>
                    <th className="px-4 py-3 font-medium rounded-tr-lg">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoadingStudents ? (
                    Array(5).fill(0).map((_, i) => (
                      <tr key={i} className="border-b border-border/50">
                        <td className="px-4 py-4"><Skeleton className="h-10 w-32 bg-secondary" /></td>
                        <td className="px-4 py-4"><Skeleton className="h-6 w-16 bg-secondary" /></td>
                        <td className="px-4 py-4"><Skeleton className="h-4 w-24 bg-secondary" /></td>
                        <td className="px-4 py-4"><Skeleton className="h-4 w-20 bg-secondary" /></td>
                        <td className="px-4 py-4"><Skeleton className="h-8 w-16 bg-secondary" /></td>
                      </tr>
                    ))
                  ) : students?.slice(0, 10).map((student) => (
                    <tr key={student.id} className="border-b border-border/50 hover:bg-secondary/20 transition-colors">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={student.avatarUrl || undefined} />
                            <AvatarFallback>{student.name.substring(0, 2).toUpperCase()}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium text-foreground">{student.name}</p>
                            <p className="text-xs text-muted-foreground">{student.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className={`
                          ${student.plan === 'premium' ? 'bg-primary/20 text-primary border-primary/30' : ''}
                          ${student.plan === 'vip' ? 'bg-purple-500/20 text-purple-400 border-purple-500/30' : ''}
                          ${student.plan === 'free' ? 'bg-secondary text-muted-foreground border-border' : ''}
                        `}>
                          {student.plan.toUpperCase()}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-muted-foreground">
                        {new Date(student.joinedAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-3 text-muted-foreground capitalize">
                        {student.language}
                      </td>
                      <td className="px-4 py-3">
                        <Button variant="ghost" size="sm" className="h-8 text-primary hover:bg-primary/10">Manage</Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
        </TabsContent>

        <TabsContent value="ai-activity" className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <Card className="glass-card border-blue-500/20">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 bg-blue-500/20 text-blue-500 rounded-xl">
                    <BookOpen className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">AI Lessons Generated</p>
                    <h3 className="text-2xl font-bold text-foreground">{aiLessons?.length || 0}</h3>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-orange-500/20">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 bg-orange-500/20 text-orange-500 rounded-xl">
                    <CheckCircle className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Homework Checks</p>
                    <h3 className="text-2xl font-bold text-foreground">{homeworkChecks?.length || 0}</h3>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-primary/20">
                <CardContent className="p-6 flex items-center gap-4">
                  <div className="p-3 bg-primary/20 text-primary rounded-xl">
                    <Sparkles className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Tutor Sessions</p>
                    <h3 className="text-2xl font-bold text-foreground">14</h3>
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-lg">Recent AI Lessons Generated</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="text-xs text-muted-foreground uppercase bg-secondary/50">
                      <tr>
                        <th className="px-4 py-3 font-medium rounded-tl-lg">Topic</th>
                        <th className="px-4 py-3 font-medium">Subject</th>
                        <th className="px-4 py-3 font-medium">Level</th>
                        <th className="px-4 py-3 font-medium">Student ID</th>
                        <th className="px-4 py-3 font-medium rounded-tr-lg">Timestamp</th>
                      </tr>
                    </thead>
                    <tbody>
                      {isLoadingAiLessons ? (
                        Array(3).fill(0).map((_, i) => (
                          <tr key={i} className="border-b border-border/50">
                            <td className="px-4 py-4"><Skeleton className="h-4 w-32 bg-secondary" /></td>
                            <td className="px-4 py-4"><Skeleton className="h-4 w-16 bg-secondary" /></td>
                            <td className="px-4 py-4"><Skeleton className="h-4 w-20 bg-secondary" /></td>
                            <td className="px-4 py-4"><Skeleton className="h-4 w-12 bg-secondary" /></td>
                            <td className="px-4 py-4"><Skeleton className="h-4 w-24 bg-secondary" /></td>
                          </tr>
                        ))
                      ) : aiLessons?.map((lesson) => (
                        <tr key={lesson.id} className="border-b border-border/50 hover:bg-secondary/20 transition-colors">
                          <td className="px-4 py-3 font-medium">{lesson.topic}</td>
                          <td className="px-4 py-3 text-muted-foreground">{lesson.subject}</td>
                          <td className="px-4 py-3 text-muted-foreground">{lesson.level}</td>
                          <td className="px-4 py-3 text-muted-foreground">{lesson.studentId}</td>
                          <td className="px-4 py-3 text-muted-foreground">
                            {new Date(lesson.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))}
                      {(!aiLessons || aiLessons.length === 0) && (
                        <tr>
                          <td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">
                            No AI lessons generated yet.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}
