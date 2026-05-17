import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  GraduationCap, Users, LayoutDashboard, CreditCard, Loader2,
  ChevronLeft, ChevronRight, Star, RefreshCw,
} from "lucide-react";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useAdminListStudents, getAdminListStudentsQueryKey } from "@workspace/api-client-react";

export default function AdminStudents() {
  const [page, setPage] = useState(1);

  const params = { page, limit: 20 };
  const { data, isLoading, refetch } = useAdminListStudents(params, {
    query: { queryKey: getAdminListStudentsQueryKey(params) },
  });

  const totalPages = data ? Math.ceil(data.total / 20) : 1;

  return (
    <div className="min-h-screen bg-muted/30 flex">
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
            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-sidebar-accent/60 text-sidebar-foreground/80 hover:text-sidebar-foreground text-sm font-medium cursor-pointer transition-colors">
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
            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-sidebar-accent text-sidebar-accent-foreground text-sm font-medium cursor-pointer">
              <Users className="w-4 h-4" />
              Students
            </div>
          </Link>
        </nav>
        <div className="p-4 border-t border-sidebar-border">
          <Link href="/">
            <Button variant="outline" size="sm" className="w-full border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent">
              Back to Site
            </Button>
          </Link>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="p-6 md:p-8 max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Students</h1>
              <p className="text-muted-foreground text-sm mt-1">
                {data?.total ?? 0} registered students
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh-students">
              <RefreshCw className="w-4 h-4 mr-1.5" />
              Refresh
            </Button>
          </motion.div>

          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/30">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Name</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Email</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Phone</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Status</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Premium Until</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Joined</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan={6} className="text-center py-16">
                        <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" />
                      </td>
                    </tr>
                  ) : (data?.data ?? []).length === 0 ? (
                    <tr>
                      <td colSpan={6} className="text-center py-16 text-muted-foreground">
                        No students yet.
                      </td>
                    </tr>
                  ) : (
                    (data?.data ?? []).map((student, i) => (
                      <motion.tr
                        key={student.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.03 }}
                        className="border-b border-border/40 hover:bg-muted/20 transition-colors"
                        data-testid={`student-row-${student.id}`}
                      >
                        <td className="px-4 py-3">
                          <div className="font-medium text-foreground">{student.name}</div>
                          {student.studentId && (
                            <div className="text-xs text-muted-foreground">ID: {student.studentId}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">{student.email}</td>
                        <td className="px-4 py-3 text-muted-foreground">{student.phone}</td>
                        <td className="px-4 py-3">
                          {student.isPremium ? (
                            <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-xs" data-testid={`student-status-${student.id}`}>
                              <Star className="w-3 h-3 mr-1" />
                              Premium
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="text-xs" data-testid={`student-status-${student.id}`}>
                              Free
                            </Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">
                          {student.premiumExpiresAt
                            ? new Date(student.premiumExpiresAt).toLocaleDateString()
                            : "—"}
                        </td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">
                          {new Date(student.createdAt).toLocaleDateString()}
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {totalPages > 1 && (
              <div className="flex items-center justify-between px-4 py-3 border-t">
                <span className="text-sm text-muted-foreground">
                  Page {page} of {totalPages}
                </span>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    data-testid="button-prev-page"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    data-testid="button-next-page"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            )}
          </Card>
        </div>
      </main>
    </div>
  );
}
