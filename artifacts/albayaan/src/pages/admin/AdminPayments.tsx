import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { toast } from "sonner";
import {
  GraduationCap, Users, LayoutDashboard, CreditCard, Loader2,
  Filter, ChevronLeft, ChevronRight, CheckCircle, XCircle, Clock, RefreshCw,
} from "lucide-react";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import {
  useAdminListPayments,
  getAdminListPaymentsQueryKey,
  useAdminUpdatePaymentStatus,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";

const STATUS_BADGE: Record<string, string> = {
  completed: "bg-green-100 text-green-700 border-green-200",
  failed: "bg-red-100 text-red-700 border-red-200",
  pending: "bg-amber-100 text-amber-700 border-amber-200",
  refunded: "bg-blue-100 text-blue-700 border-blue-200",
};

const METHOD_LABEL: Record<string, string> = {
  evc_plus: "EVC Plus",
  zaad: "Zaad",
  sahal: "Sahal",
  premier_bank: "Premier Bank",
};

export default function AdminPayments() {
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState("all");
  const [methodFilter, setMethodFilter] = useState("all");
  const queryClient = useQueryClient();

  const params = {
    page,
    limit: 15,
    ...(statusFilter !== "all" ? { status: statusFilter } : {}),
    ...(methodFilter !== "all" ? { method: methodFilter } : {}),
  };

  const { data, isLoading, refetch } = useAdminListPayments(params, {
    query: { queryKey: getAdminListPaymentsQueryKey(params) },
  });

  const updateStatus = useAdminUpdatePaymentStatus();

  function handleStatusChange(id: string, status: string) {
    updateStatus.mutate(
      { id, data: { status: status as "completed" | "failed" | "pending" | "refunded" } },
      {
        onSuccess: () => {
          toast.success(`Payment marked as ${status}`);
          queryClient.invalidateQueries({ queryKey: getAdminListPaymentsQueryKey(params) });
        },
        onError: () => toast.error("Failed to update status"),
      }
    );
  }

  const totalPages = data ? Math.ceil(data.total / 15) : 1;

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
            <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-lg bg-sidebar-accent text-sidebar-accent-foreground text-sm font-medium cursor-pointer">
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
            <Button variant="outline" size="sm" className="w-full border-sidebar-border text-sidebar-foreground hover:bg-sidebar-accent">
              Back to Site
            </Button>
          </Link>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 overflow-auto">
        <div className="p-6 md:p-8 max-w-6xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Payments</h1>
              <p className="text-muted-foreground text-sm mt-1">
                {data?.total ?? 0} total transactions
              </p>
            </div>
            <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh-payments">
              <RefreshCw className="w-4 h-4 mr-1.5" />
              Refresh
            </Button>
          </motion.div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-6">
            <div className="flex items-center gap-2">
              <Filter className="w-4 h-4 text-muted-foreground" />
              <Select value={statusFilter} onValueChange={(v) => { setStatusFilter(v); setPage(1); }}>
                <SelectTrigger className="w-36" data-testid="filter-status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Select value={methodFilter} onValueChange={(v) => { setMethodFilter(v); setPage(1); }}>
              <SelectTrigger className="w-40" data-testid="filter-method">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                <SelectItem value="evc_plus">EVC Plus</SelectItem>
                <SelectItem value="zaad">Zaad</SelectItem>
                <SelectItem value="sahal">Sahal</SelectItem>
                <SelectItem value="premier_bank">Premier Bank</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="border-b bg-muted/30">
                  <tr>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Student</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Plan</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Method</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Amount</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Status</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Date</th>
                    <th className="px-4 py-3 text-left font-semibold text-muted-foreground">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {isLoading ? (
                    <tr>
                      <td colSpan={7} className="text-center py-16">
                        <Loader2 className="w-6 h-6 animate-spin text-primary mx-auto" />
                      </td>
                    </tr>
                  ) : (data?.data ?? []).length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-16 text-muted-foreground">
                        No payments found.
                      </td>
                    </tr>
                  ) : (
                    (data?.data ?? []).map((tx, i) => (
                      <motion.tr
                        key={tx.id}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: i * 0.03 }}
                        className="border-b border-border/40 hover:bg-muted/20 transition-colors"
                        data-testid={`admin-payment-row-${tx.id}`}
                      >
                        <td className="px-4 py-3">
                          <div className="font-medium text-foreground">{tx.studentName ?? "Unknown"}</div>
                          <div className="text-xs text-muted-foreground">{tx.studentEmail ?? "—"}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium">{tx.planName}</div>
                          <div className="text-xs text-muted-foreground capitalize">{tx.billingCycle}</div>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground">
                          {METHOD_LABEL[tx.paymentMethod] ?? tx.paymentMethod}
                        </td>
                        <td className="px-4 py-3 font-semibold">
                          ${tx.amount} <span className="text-xs text-muted-foreground">{tx.currency}</span>
                        </td>
                        <td className="px-4 py-3">
                          <Badge className={`capitalize text-xs ${STATUS_BADGE[tx.status] ?? ""}`} data-testid={`payment-status-${tx.id}`}>
                            {tx.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 text-muted-foreground text-xs">
                          {new Date(tx.createdAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3">
                          {tx.status === "pending" && (
                            <div className="flex gap-1">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-2 text-green-600 border-green-200 hover:bg-green-50 text-xs"
                                onClick={() => handleStatusChange(tx.id, "completed")}
                                disabled={updateStatus.isPending}
                                data-testid={`button-approve-${tx.id}`}
                              >
                                <CheckCircle className="w-3 h-3 mr-1" />
                                Approve
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-7 px-2 text-red-600 border-red-200 hover:bg-red-50 text-xs"
                                onClick={() => handleStatusChange(tx.id, "failed")}
                                disabled={updateStatus.isPending}
                                data-testid={`button-reject-${tx.id}`}
                              >
                                <XCircle className="w-3 h-3 mr-1" />
                                Reject
                              </Button>
                            </div>
                          )}
                          {tx.status === "completed" && (
                            <Button
                              size="sm"
                              variant="outline"
                              className="h-7 px-2 text-blue-600 border-blue-200 hover:bg-blue-50 text-xs"
                              onClick={() => handleStatusChange(tx.id, "refunded")}
                              disabled={updateStatus.isPending}
                              data-testid={`button-refund-${tx.id}`}
                            >
                              <RefreshCw className="w-3 h-3 mr-1" />
                              Refund
                            </Button>
                          )}
                        </td>
                      </motion.tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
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
