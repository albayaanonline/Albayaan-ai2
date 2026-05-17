import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  GraduationCap, Users, DollarSign, TrendingUp, CheckCircle,
  XCircle, Clock, LayoutDashboard, CreditCard, ArrowRight, Loader2,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAdminGetStats, getAdminGetStatsQueryKey } from "@workspace/api-client-react";

const METHOD_LABEL: Record<string, string> = {
  evc_plus: "EVC Plus",
  zaad: "Zaad",
  sahal: "Sahal",
  premier_bank: "Premier Bank",
};

const STATUS_BADGE: Record<string, string> = {
  completed: "bg-green-100 text-green-700 border-green-200",
  failed: "bg-red-100 text-red-700 border-red-200",
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  refunded: "bg-blue-100 text-blue-700 border-blue-200",
};

export default function AdminDashboard() {
  const { data: stats, isLoading } = useAdminGetStats({
    query: { queryKey: getAdminGetStatsQueryKey(), refetchInterval: 30000 },
  });

  return (
    <div className="min-h-screen bg-muted/30">
      {/* Sidebar + Content Layout */}
      <div className="flex min-h-screen">
        {/* Sidebar */}
        <aside className="w-64 bg-sidebar text-sidebar-foreground border-r border-sidebar-border hidden md:flex flex-col">
          <div className="p-6 border-b border-sidebar-border">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
                <GraduationCap className="w-5 h-5 text-sidebar-primary-foreground" />
              </div>
              <div>
                <div className="font-bold text-sm">Albayaan</div>
                <div className="text-xs text-sidebar-foreground/60">Admin Panel</div>
              </div>
            </div>
          </div>
          <nav className="flex-1 p-4 space-y-1">
            <Link href="/admin">
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-sidebar-accent text-sidebar-accent-foreground text-sm font-medium cursor-pointer">
                <LayoutDashboard className="w-4 h-4" />
                Dashboard
              </div>
            </Link>
            <Link href="/admin/payments">
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-sidebar-accent/60 text-sidebar-foreground/80 hover:text-sidebar-foreground text-sm font-medium cursor-pointer transition-colors">
                <CreditCard className="w-4 h-4" />
                Payments
              </div>
            </Link>
            <Link href="/admin/students">
              <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-sidebar-accent/60 text-sidebar-foreground/80 hover:text-sidebar-foreground text-sm font-medium cursor-pointer transition-colors">
                <Users className="w-4 h-4" />
                Students
              </div>
            </Link>
          </nav>
          <div className="p-4 border-t border-sidebar-border">
            <Link href="/">
              <Button variant="outline" size="sm" className="w-full border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent" data-testid="button-admin-back">
                Back to Site
              </Button>
            </Link>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <div className="p-6 md:p-8 max-w-6xl mx-auto">
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
              <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
              <p className="text-muted-foreground text-sm mt-1">Payment and student management overview.</p>
            </motion.div>

            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : (
              <>
                {/* Stats Grid */}
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                  {[
                    {
                      label: "Total Revenue",
                      value: `$${stats?.totalRevenue?.toFixed(2) ?? "0.00"}`,
                      sub: `$${stats?.monthlyRevenue?.toFixed(2) ?? "0"} this month`,
                      icon: DollarSign,
                      color: "text-green-600",
                      bg: "bg-green-50",
                      testId: "stat-revenue",
                    },
                    {
                      label: "Total Students",
                      value: stats?.totalStudents ?? 0,
                      sub: `${stats?.premiumStudents ?? 0} premium`,
                      icon: Users,
                      color: "text-blue-600",
                      bg: "bg-blue-50",
                      testId: "stat-students",
                    },
                    {
                      label: "Transactions",
                      value: stats?.totalTransactions ?? 0,
                      sub: `${stats?.successRate ?? 0}% success rate`,
                      icon: TrendingUp,
                      color: "text-primary",
                      bg: "bg-primary/10",
                      testId: "stat-transactions",
                    },
                    {
                      label: "Top Plan",
                      value: stats?.topPlan ?? "—",
                      sub: "Most subscribed",
                      icon: GraduationCap,
                      color: "text-accent-foreground",
                      bg: "bg-accent/20",
                      testId: "stat-top-plan",
                    },
                  ].map((s, i) => (
                    <motion.div
                      key={s.label}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: i * 0.07 }}
                    >
                      <Card data-testid={s.testId}>
                        <CardContent className="pt-5 pb-5">
                          <div className="flex items-center justify-between mb-3">
                            <div className={`w-9 h-9 rounded-lg ${s.bg} flex items-center justify-center`}>
                              <s.icon className={`w-5 h-5 ${s.color}`} />
                            </div>
                          </div>
                          <div className="text-2xl font-bold text-foreground">{s.value}</div>
                          <div className="text-xs text-muted-foreground mt-1">{s.sub}</div>
                          <div className="text-xs font-medium text-foreground/60 mt-1">{s.label}</div>
                        </CardContent>
                      </Card>
                    </motion.div>
                  ))}
                </div>

                <div className="grid lg:grid-cols-2 gap-6">
                  {/* Recent Activity */}
                  <Card>
                    <CardHeader className="pb-2 flex flex-row items-center justify-between">
                      <h2 className="font-semibold text-foreground">Recent Transactions</h2>
                      <Link href="/admin/payments">
                        <Button variant="ghost" size="sm" data-testid="button-view-all-payments">
                          View all <ArrowRight className="w-3.5 h-3.5 ml-1" />
                        </Button>
                      </Link>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {(stats?.recentActivity ?? []).length === 0 ? (
                          <p className="text-sm text-muted-foreground text-center py-6">No transactions yet.</p>
                        ) : (
                          (stats?.recentActivity ?? []).map((tx) => (
                            <div key={tx.id} className="flex items-center justify-between py-2 border-b border-border/40 last:border-0" data-testid={`recent-tx-${tx.id}`}>
                              <div className="min-w-0">
                                <div className="text-sm font-medium text-foreground truncate">{tx.studentName ?? "Unknown"}</div>
                                <div className="text-xs text-muted-foreground">
                                  {tx.planName} &middot; {METHOD_LABEL[tx.paymentMethod] ?? tx.paymentMethod}
                                </div>
                              </div>
                              <div className="flex items-center gap-2 flex-shrink-0 ml-2">
                                <span className="text-sm font-semibold">${tx.amount}</span>
                                <Badge className={`text-xs ${STATUS_BADGE[tx.status] ?? ""}`}>{tx.status}</Badge>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </CardContent>
                  </Card>

                  {/* Quick Actions */}
                  <Card>
                    <CardHeader className="pb-2">
                      <h2 className="font-semibold text-foreground">Quick Actions</h2>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <Link href="/admin/payments">
                        <Button variant="outline" className="w-full justify-start" data-testid="button-manage-payments">
                          <CreditCard className="w-4 h-4 mr-2 text-primary" />
                          Manage Payments
                        </Button>
                      </Link>
                      <Link href="/admin/students">
                        <Button variant="outline" className="w-full justify-start" data-testid="button-manage-students">
                          <Users className="w-4 h-4 mr-2 text-primary" />
                          Manage Students
                        </Button>
                      </Link>
                      <Link href="/transactions">
                        <Button variant="outline" className="w-full justify-start" data-testid="button-view-all-transactions">
                          <TrendingUp className="w-4 h-4 mr-2 text-primary" />
                          Transaction History
                        </Button>
                      </Link>
                      <div className="bg-muted/60 rounded-lg p-3 text-sm">
                        <div className="grid grid-cols-3 gap-3 text-center">
                          <div>
                            <CheckCircle className="w-5 h-5 text-green-600 mx-auto mb-1" />
                            <div className="text-xs text-muted-foreground">Success Rate</div>
                            <div className="font-bold text-foreground" data-testid="success-rate">{stats?.successRate ?? 0}%</div>
                          </div>
                          <div>
                            <Users className="w-5 h-5 text-blue-600 mx-auto mb-1" />
                            <div className="text-xs text-muted-foreground">Premium</div>
                            <div className="font-bold text-foreground" data-testid="premium-count">{stats?.premiumStudents ?? 0}</div>
                          </div>
                          <div>
                            <DollarSign className="w-5 h-5 text-green-600 mx-auto mb-1" />
                            <div className="text-xs text-muted-foreground">This Month</div>
                            <div className="font-bold text-foreground" data-testid="monthly-revenue">${stats?.monthlyRevenue?.toFixed(0) ?? 0}</div>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
}
