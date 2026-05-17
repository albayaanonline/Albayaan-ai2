import { useRoute, Link } from "wouter";
import { motion } from "framer-motion";
import { GraduationCap, XCircle, RefreshCw, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useGetTransaction, getGetTransactionQueryKey } from "@workspace/api-client-react";

export default function PaymentFailed() {
  const [, params] = useRoute("/payment/failed/:transactionId");
  const transactionId = params?.transactionId ?? "";

  const { data: transaction } = useGetTransaction(transactionId, {
    query: { enabled: !!transactionId, queryKey: getGetTransactionQueryKey(transactionId) },
  });

  return (
    <div className="min-h-screen bg-red-50/50">
      <nav className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">Albayaan</span>
          </Link>
        </div>
      </nav>

      <div className="max-w-lg mx-auto px-4 py-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="text-center mb-8"
        >
          <div className="w-24 h-24 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-6">
            <XCircle className="w-14 h-14 text-red-500" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-2" data-testid="failed-title">Payment Failed</h1>
          <p className="text-muted-foreground">
            Unfortunately, your payment could not be processed. No charges were made.
          </p>
        </motion.div>

        {transaction && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="mb-6">
              <CardContent className="pt-6 pb-6 space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  <Badge variant="destructive" data-testid="failed-status-badge">Failed</Badge>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Plan</span>
                  <span className="font-medium" data-testid="failed-plan-name">{transaction.planName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Amount</span>
                  <span className="font-medium" data-testid="failed-amount">${transaction.amount} {transaction.currency}</span>
                </div>
                {transaction.failureReason && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reason</span>
                    <span className="text-red-600 font-medium text-right max-w-[60%]" data-testid="failed-reason">
                      {transaction.failureReason}
                    </span>
                  </div>
                )}
                {transaction.referenceCode && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Reference</span>
                    <span className="font-mono font-medium">{transaction.referenceCode}</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-3"
        >
          <Link href="/plans">
            <Button className="w-full" data-testid="button-retry-payment">
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </Link>
          <Link href="/transactions">
            <Button variant="outline" className="w-full" data-testid="button-view-history">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Transaction History
            </Button>
          </Link>
        </motion.div>

        <p className="text-center text-xs text-muted-foreground mt-8">
          Need help? Contact our support team at support@albayaan.edu.so
        </p>
      </div>
    </div>
  );
}
