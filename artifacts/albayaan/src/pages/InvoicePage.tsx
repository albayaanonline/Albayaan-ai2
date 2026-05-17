import { useRoute, Link } from "wouter";
import { GraduationCap, Printer, ArrowLeft, CheckCircle, XCircle, Clock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useGetInvoice, getGetInvoiceQueryKey } from "@workspace/api-client-react";

export default function InvoicePage() {
  const [, params] = useRoute("/invoice/:transactionId");
  const transactionId = params?.transactionId ?? "";

  const { data: invoice, isLoading } = useGetInvoice(transactionId, {
    query: { enabled: !!transactionId, queryKey: getGetInvoiceQueryKey(transactionId) },
  });

  const STATUS_ICON: Record<string, React.ReactNode> = {
    completed: <CheckCircle className="w-5 h-5 text-green-600" />,
    failed: <XCircle className="w-5 h-5 text-red-500" />,
    pending: <Clock className="w-5 h-5 text-amber-500" />,
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!invoice) {
    return (
      <div className="min-h-screen flex items-center justify-center text-muted-foreground">
        Invoice not found. <Link href="/transactions" className="text-primary ml-2">Back to transactions</Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Actions bar - hidden on print */}
      <div className="print:hidden sticky top-0 z-50 border-b bg-white/95 backdrop-blur-sm">
        <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
          <Link href="/transactions">
            <Button variant="ghost" size="sm" data-testid="button-back-transactions">
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
          </Link>
          <Button onClick={() => window.print()} data-testid="button-print-invoice">
            <Printer className="w-4 h-4 mr-2" />
            Print Invoice
          </Button>
        </div>
      </div>

      {/* Invoice Document */}
      <div className="max-w-3xl mx-auto px-4 py-12 print:py-4 print:px-8">
        <div className="bg-white border rounded-xl shadow-sm p-10 print:shadow-none print:border-none" data-testid="invoice-document">

          {/* Header */}
          <div className="flex items-start justify-between mb-10">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
                  <GraduationCap className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="font-bold text-xl text-foreground">Albayaan AI College</div>
                  <div className="text-xs text-muted-foreground">Mogadishu, Somalia</div>
                </div>
              </div>
              <div className="text-sm text-muted-foreground mt-1">info@albayaan.edu.so</div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-foreground">INVOICE</div>
              <div className="text-sm text-muted-foreground mt-1" data-testid="invoice-number">#{invoice.invoiceNumber}</div>
              <div className="text-sm text-muted-foreground">
                {new Date(invoice.issuedAt).toLocaleDateString("en-US", {
                  year: "numeric", month: "long", day: "numeric",
                })}
              </div>
            </div>
          </div>

          <Separator className="mb-8" />

          {/* Bill To & Payment Status */}
          <div className="grid grid-cols-2 gap-8 mb-8">
            <div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Bill To</div>
              <div className="font-semibold text-foreground" data-testid="invoice-student-name">{invoice.studentName}</div>
              <div className="text-sm text-muted-foreground" data-testid="invoice-student-email">{invoice.studentEmail}</div>
              {invoice.studentPhone && (
                <div className="text-sm text-muted-foreground">{invoice.studentPhone}</div>
              )}
              {invoice.studentId && (
                <div className="text-sm text-muted-foreground">Student ID: {invoice.studentId}</div>
              )}
            </div>
            <div>
              <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-3">Payment Status</div>
              <div className="flex items-center gap-2">
                {STATUS_ICON[invoice.status] ?? <Clock className="w-5 h-5 text-muted-foreground" />}
                <span className="font-semibold capitalize text-foreground" data-testid="invoice-status">{invoice.status}</span>
              </div>
              {invoice.referenceCode && (
                <div className="text-sm text-muted-foreground mt-1">
                  Ref: <span className="font-mono" data-testid="invoice-reference">{invoice.referenceCode}</span>
                </div>
              )}
            </div>
          </div>

          {/* Line Items */}
          <div className="bg-muted/30 rounded-lg overflow-hidden mb-6">
            <table className="w-full text-sm">
              <thead className="bg-muted/60">
                <tr>
                  <th className="px-4 py-3 text-left font-semibold text-foreground">Description</th>
                  <th className="px-4 py-3 text-center font-semibold text-foreground">Billing</th>
                  <th className="px-4 py-3 text-right font-semibold text-foreground">Amount</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-t border-border/50">
                  <td className="px-4 py-4">
                    <div className="font-medium text-foreground" data-testid="invoice-plan-name">{invoice.planName}</div>
                    <div className="text-muted-foreground text-xs mt-0.5">Albayaan AI College Subscription</div>
                    {invoice.subscriptionStartDate && invoice.subscriptionEndDate && (
                      <div className="text-muted-foreground text-xs mt-0.5">
                        {new Date(invoice.subscriptionStartDate).toLocaleDateString()} —{" "}
                        {new Date(invoice.subscriptionEndDate).toLocaleDateString()}
                      </div>
                    )}
                  </td>
                  <td className="px-4 py-4 text-center capitalize text-muted-foreground">{invoice.billingCycle}</td>
                  <td className="px-4 py-4 text-right font-semibold" data-testid="invoice-amount">
                    ${invoice.amount} {invoice.currency}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Totals */}
          <div className="flex justify-end mb-8">
            <div className="w-64 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>${invoice.amount} {invoice.currency}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Tax (0%)</span>
                <span>$0.00</span>
              </div>
              <Separator />
              <div className="flex justify-between font-bold text-base">
                <span>Total</span>
                <span data-testid="invoice-total">${invoice.amount} {invoice.currency}</span>
              </div>
            </div>
          </div>

          {/* Payment Method */}
          <div className="bg-muted/30 rounded-lg p-4 mb-6 text-sm">
            <div className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Payment Method</div>
            <div className="text-foreground font-medium" data-testid="invoice-payment-method">{invoice.paymentMethod}</div>
          </div>

          <Separator className="mb-6" />

          {/* Footer */}
          <div className="text-center text-xs text-muted-foreground">
            <p>Thank you for choosing Albayaan AI College.</p>
            <p className="mt-1">For support: support@albayaan.edu.so | www.albayaan.edu.so</p>
          </div>
        </div>
      </div>
    </div>
  );
}
