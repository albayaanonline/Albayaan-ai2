import { Router } from "express";
import { db } from "@workspace/db";
import { transactionsTable, studentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/invoices/:transactionId", async (req, res) => {
  const [tx] = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.id, req.params.transactionId));

  if (!tx) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }

  const [student] = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.id, tx.studentId));

  const invoiceNumber = `ALB-${tx.createdAt.getFullYear()}-${String(tx.createdAt.getMonth() + 1).padStart(2, "0")}-${tx.id.slice(0, 8).toUpperCase()}`;

  let subStart: string | null = null;
  let subEnd: string | null = null;

  if (tx.status === "completed" && tx.completedAt) {
    const months = tx.billingCycle === "yearly" ? 12 : 1;
    const start = new Date(tx.completedAt);
    const end = new Date(tx.completedAt);
    end.setMonth(end.getMonth() + months);
    subStart = start.toISOString();
    subEnd = end.toISOString();
  }

  const paymentMethodLabels: Record<string, string> = {
    evc_plus: "EVC Plus (Hormuud)",
    zaad: "Zaad Service (Telesom)",
    sahal: "Sahal (Salaam Bank)",
    premier_bank: "Premier Bank (Mastercard)",
  };

  res.json({
    invoiceNumber,
    issuedAt: tx.createdAt.toISOString(),
    studentName: tx.studentName ?? student?.name ?? "Unknown",
    studentEmail: tx.studentEmail ?? student?.email ?? "",
    studentPhone: student?.phone ?? null,
    studentId: student?.studentId ?? null,
    planName: tx.planName,
    billingCycle: tx.billingCycle,
    amount: Number(tx.amount),
    currency: tx.currency,
    paymentMethod: paymentMethodLabels[tx.paymentMethod] ?? tx.paymentMethod,
    referenceCode: tx.referenceCode ?? null,
    status: tx.status,
    subscriptionStartDate: subStart,
    subscriptionEndDate: subEnd,
  });
});

export default router;
