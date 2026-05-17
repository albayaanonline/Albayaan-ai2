import { useState } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  GraduationCap,
  ArrowLeft,
  Loader2,
  FileText,
  Filter,
  CheckCircle,
  XCircle,
  Clock,
  RefreshCw,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useListTransactions, getListTransactionsQueryKey } from "@workspace/api-client-react";
import { getStudentId } from "@/lib/student";

const STATUS_ICONS = {
  completed: <CheckCircle className="w-4 h-4 text-green-600" />,
  failed: <XCircle className="w-4 h-4 text-red-500" />,
  pending: <Clock className="w-4 h-4 text-amber-500" />,
  refunded: <RefreshCw className="w-4 h-4 text-blue-500" />,
};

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

export default function Transactions() {
  const studentId = getStudentId();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const params = {
    ...(studentId ? { studentId } : {}),
    ...(statusFilter !== "all" ? { status: statusFilter } : {}),
  };

  const { data: transactions, isLoading, refetch } = useListTransactions(params, {
    query: { queryKey: getListTransactionsQueryKey(params) },
  });

  return (
    <div className="min-h-screen bg-background">
      <nav className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">Albayaan</span>
          </Link>
          <Link href="/">
            <Button variant="ghost" size="sm" data-testid="button-back-home">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
          </Link>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-3xl font-bold text-foreground">Transaction History</h1>
            <p className="text-muted-foreground mt-1">Your payment records and subscription history.</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => refetch()} data-testid="button-refresh">
            <RefreshCw className="w-4 h-4 mr-1.5" />
            Refresh
          </Button>
        </motion.div>

        {/* Filter */}
        <div className="flex items-center gap-3 mb-6">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-40" data-testid="filter-status">
              <SelectValue placeholder="Filter by status" />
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

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (transactions ?? []).length === 0 ? (
          <Card>
            <CardContent className="py-20 text-center">
              <FileText className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold text-foreground mb-1">No transactions yet</h3>
              <p className="text-muted-foreground text-sm mb-4">Start your learning journey by choosing a plan.</p>
              <Link href="/plans">
                <Button size="sm" data-testid="button-view-plans">View Plans</Button>
              </Link>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-3">
            {(transactions ?? []).map((tx, i) => (
              <motion.div
                key={tx.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                data-testid={`transaction-row-${tx.id}`}
              >
                <Card className="hover:shadow-sm transition-shadow">
                  <CardContent className="py-4 px-6">
                    <div className="flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3 min-w-0">
                        {STATUS_ICONS[tx.status as keyof typeof STATUS_ICONS] ?? <Clock className="w-4 h-4 text-muted-foreground" />}
                        <div className="min-w-0">
                          <div className="font-semibold text-foreground truncate" data-testid={`tx-plan-${tx.id}`}>
                            {tx.planName}
                          </div>
                          <div className="text-xs text-muted-foreground">
                            {METHOD_LABEL[tx.paymentMethod] ?? tx.paymentMethod} &middot; {tx.billingCycle} &middot; {new Date(tx.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="text-right">
                          <div className="font-bold text-foreground" data-testid={`tx-amount-${tx.id}`}>
                            ${tx.amount} <span className="text-xs text-muted-foreground">{tx.currency}</span>
                          </div>
                          {tx.referenceCode && (
                            <div className="text-xs text-muted-foreground font-mono">{tx.referenceCode}</div>
                          )}
                        </div>
                        <Badge
                          className={`capitalize ${STATUS_BADGE[tx.status] ?? ""}`}
                          data-testid={`tx-status-${tx.id}`}
                        >
                          {tx.status}
                        </Badge>
                        {tx.status === "completed" && (
                          <Link href={`/invoice/${tx.id}`}>
                            <Button variant="ghost" size="sm" data-testid={`button-invoice-${tx.id}`}>
                              <FileText className="w-3.5 h-3.5" />
                            </Button>
                          </Link>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
