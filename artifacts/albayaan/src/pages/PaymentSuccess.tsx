import { useRoute, Link } from "wouter";
import { motion } from "framer-motion";
import { GraduationCap, CheckCircle, Download, FileText, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  useGetTransaction,
  getGetTransactionQueryKey,
  useGetInvoice,
  getGetInvoiceQueryKey,
} from "@workspace/api-client-react";

const methodLabel: Record<string, string> = {
  evc_plus: "EVC Plus (Hormuud)",
  zaad: "Zaad Service (Telesom)",
  sahal: "Sahal (Salaam Bank)",
  premier_bank: "Premier Bank (Mastercard)",
};

export default function PaymentSuccess() {
  const [, params] = useRoute("/payment/success/:transactionId");
  const transactionId = params?.transactionId ?? "";

  const { data: transaction } = useGetTransaction(transactionId, {
    query: { enabled: !!transactionId, queryKey: getGetTransactionQueryKey(transactionId) },
  });

  const { data: invoice } = useGetInvoice(transactionId, {
    query: { enabled: !!transactionId, queryKey: getGetInvoiceQueryKey(transactionId) },
  });

  function handlePrint() {
    window.print();
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-background print:bg-white">
      <nav className="sticky top-0 z-50 border-b bg-white/95 backdrop-blur-sm print:hidden">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <GraduationCap className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-xl tracking-tight">Albayaan</span>
          </Link>
        </div>
      </nav>

      <div className="max-w-xl mx-auto px-4 py-16">
        {/* Success Animation */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ type: "spring", duration: 0.6 }}
          className="text-center mb-8"
        >
          <div className="relative inline-block">
            {[...Array(8)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-2 h-2 rounded-full bg-green-400"
                initial={{ opacity: 0, scale: 0 }}
                animate={{
                  opacity: [0, 1, 0],
                  scale: [0, 1, 0],
                  x: Math.cos((i * Math.PI * 2) / 8) * 60,
                  y: Math.sin((i * Math.PI * 2) / 8) * 60,
                }}
                transition={{ delay: 0.3 + i * 0.05, duration: 0.8 }}
              />
            ))}
            <div className="w-24 h-24 rounded-full bg-green-100 flex items-center justify-center mx-auto">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: "spring", delay: 0.2 }}
              >
                <CheckCircle className="w-14 h-14 text-green-600" />
              </motion.div>
            </div>
          </div>
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <h1 className="text-3xl font-bold text-foreground mt-6 mb-2" data-testid="success-title">Payment Successful!</h1>
            <p className="text-muted-foreground">
              Your premium access to Albayaan AI College is now active.
            </p>
          </motion.div>
        </motion.div>

        {/* Transaction Summary */}
        {transaction && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="mb-6">
              <CardContent className="pt-6 pb-6 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-muted-foreground text-sm">Status</span>
                  <Badge className="bg-green-100 text-green-700 border-green-200" data-testid="status-badge">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Completed
                  </Badge>
                </div>
                <Separator />
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Plan</span>
                    <span className="font-medium" data-testid="success-plan-name">{transaction.planName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Billing</span>
                    <span className="font-medium capitalize">{transaction.billingCycle}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Payment Method</span>
                    <span className="font-medium">{methodLabel[transaction.paymentMethod] ?? transaction.paymentMethod}</span>
                  </div>
                  {transaction.referenceCode && (
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Reference</span>
                      <span className="font-mono font-medium" data-testid="success-reference">{transaction.referenceCode}</span>
                    </div>
                  )}
                  <Separator />
                  <div className="flex justify-between text-base font-bold">
                    <span>Amount Paid</span>
                    <span className="text-green-700" data-testid="success-amount">${transaction.amount} {transaction.currency}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Invoice */}
        {invoice && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="mb-6 bg-muted/40 border-dashed">
              <CardContent className="pt-4 pb-4">
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <FileText className="w-4 h-4" />
                    Invoice #{invoice.invoiceNumber}
                  </div>
                  {invoice.subscriptionEndDate && (
                    <span className="text-muted-foreground">
                      Valid until: {new Date(invoice.subscriptionEndDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Actions */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
          className="flex flex-col gap-3 print:hidden"
        >
          <Button onClick={handlePrint} variant="outline" className="w-full" data-testid="button-download-receipt">
            <Download className="w-4 h-4 mr-2" />
            Download Receipt
          </Button>
          <Link href={`/invoice/${transactionId}`}>
            <Button variant="outline" className="w-full" data-testid="button-view-invoice">
              <FileText className="w-4 h-4 mr-2" />
              View Full Invoice
            </Button>
          </Link>
          <Link href="/transactions">
            <Button className="w-full" data-testid="button-view-transactions">
              View Transaction History
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
        </motion.div>
      </div>
    </div>
  );
}
