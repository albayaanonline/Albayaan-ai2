import { useEffect, useState } from "react";
import { useRoute, useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { toast } from "sonner";
import { GraduationCap, Loader2, Clock, CheckCircle, XCircle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGetTransaction, getGetTransactionQueryKey, useVerifyPayment } from "@workspace/api-client-react";

export default function PaymentPending() {
  const [, params] = useRoute("/payment/pending/:transactionId");
  const [, setLocation] = useLocation();
  const transactionId = params?.transactionId ?? "";
  const [manualRef, setManualRef] = useState("");
  const [secondsLeft, setSecondsLeft] = useState(900); // 15 min

  const { data: transaction, refetch } = useGetTransaction(transactionId, {
    query: {
      enabled: !!transactionId,
      queryKey: getGetTransactionQueryKey(transactionId),
      refetchInterval: 5000,
    },
  });

  const verifyPayment = useVerifyPayment();

  // Countdown
  useEffect(() => {
    const interval = setInterval(() => {
      setSecondsLeft((s) => Math.max(0, s - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Auto-redirect on completion
  useEffect(() => {
    if (transaction?.status === "completed") {
      toast.success("Payment confirmed!");
      setTimeout(() => setLocation(`/payment/success/${transactionId}`), 1500);
    } else if (transaction?.status === "failed") {
      toast.error("Payment failed.");
      setTimeout(() => setLocation(`/payment/failed/${transactionId}`), 1500);
    }
  }, [transaction?.status, transactionId, setLocation]);

  function handleVerify() {
    const ref = manualRef || transaction?.referenceCode || "";
    verifyPayment.mutate(
      { data: { transactionId, referenceCode: ref } },
      {
        onSuccess: (tx) => {
          if (tx.status === "completed") {
            toast.success("Payment verified successfully!");
            setLocation(`/payment/success/${transactionId}`);
          }
        },
        onError: () => toast.error("Verification failed. Please check your reference code."),
      }
    );
  }

  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const methodLabel: Record<string, string> = {
    evc_plus: "EVC Plus",
    zaad: "Zaad Service",
    sahal: "Sahal",
    premier_bank: "Premier Bank",
  };

  return (
    <div className="min-h-screen bg-muted/30">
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
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <Card>
            <CardContent className="pt-8 pb-8 text-center space-y-6">
              <div className="relative w-20 h-20 mx-auto">
                <div className="absolute inset-0 rounded-full bg-amber-100 flex items-center justify-center">
                  <Clock className="w-10 h-10 text-amber-600" />
                </div>
                <motion.div
                  className="absolute inset-0 rounded-full border-4 border-amber-400 border-t-transparent"
                  animate={{ rotate: 360 }}
                  transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
                />
              </div>

              <div>
                <h1 className="text-2xl font-bold text-foreground mb-2">Waiting for Payment</h1>
                <p className="text-muted-foreground text-sm">
                  A payment request has been sent to your{" "}
                  <strong>{methodLabel[transaction?.paymentMethod ?? ""] ?? transaction?.paymentMethod}</strong> account.
                </p>
              </div>

              {transaction?.referenceCode && (
                <div className="bg-muted/60 rounded-lg p-4">
                  <div className="text-xs text-muted-foreground mb-1">Reference Code</div>
                  <div className="text-2xl font-mono font-bold text-foreground tracking-widest" data-testid="reference-code">
                    {transaction.referenceCode}
                  </div>
                </div>
              )}

              <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>
                  Expires in{" "}
                  <span className={`font-mono font-semibold ${secondsLeft < 60 ? "text-red-500" : "text-foreground"}`}>
                    {String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}
                  </span>
                </span>
              </div>

              <div className="border-t pt-6 space-y-3">
                <p className="text-sm text-muted-foreground">
                  Already paid? Enter your reference code to verify manually:
                </p>
                <div className="flex gap-2">
                  <Input
                    placeholder="Reference code..."
                    value={manualRef}
                    onChange={(e) => setManualRef(e.target.value)}
                    data-testid="input-reference-code"
                  />
                  <Button
                    onClick={handleVerify}
                    disabled={verifyPayment.isPending}
                    data-testid="button-verify"
                  >
                    {verifyPayment.isPending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      "Verify"
                    )}
                  </Button>
                </div>
              </div>

              <div className="flex gap-3 justify-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => refetch()}
                  data-testid="button-refresh-status"
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
                  Refresh Status
                </Button>
                <Link href="/plans">
                  <Button variant="ghost" size="sm" data-testid="button-cancel">
                    Cancel
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          {transaction && (
            <Card className="text-sm">
              <CardContent className="pt-4 pb-4">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div className="text-muted-foreground">Plan</div>
                  <div className="font-medium text-right" data-testid="pending-plan-name">{transaction.planName}</div>
                  <div className="text-muted-foreground">Amount</div>
                  <div className="font-medium text-right" data-testid="pending-amount">${transaction.amount} {transaction.currency}</div>
                  <div className="text-muted-foreground">Status</div>
                  <div className="text-right">
                    <span className="inline-flex items-center gap-1 text-amber-600 font-medium" data-testid="pending-status">
                      <Loader2 className="w-3 h-3 animate-spin" />
                      Pending
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </div>
  );
}
