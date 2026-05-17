import { Router } from "express";
import { db } from "@workspace/db";
import {
  transactionsTable,
  studentsTable,
  plansTable,
  subscriptionsTable,
} from "@workspace/db";
import { eq, desc, sql, and } from "drizzle-orm";
import { randomUUID } from "crypto";

const router = Router();

function generateReferenceCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 8; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

function getPaymentMethodLabel(method: string) {
  const map: Record<string, string> = {
    evc_plus: "EVC Plus",
    zaad: "Zaad Service",
    sahal: "Sahal",
    premier_bank: "Premier Bank (Mastercard)",
  };
  return map[method] ?? method;
}

router.post("/payments/initiate", async (req, res) => {
  const { studentId, planId, billingCycle, paymentMethod, phoneNumber, amount, currency } = req.body;

  if (!studentId || !planId || !billingCycle || !paymentMethod) {
    res.status(400).json({ error: "Missing required fields" });
    return;
  }

  const [plan] = await db.select().from(plansTable).where(eq(plansTable.id, planId));
  if (!plan) {
    res.status(400).json({ error: "Plan not found" });
    return;
  }

  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, studentId));
  if (!student) {
    res.status(400).json({ error: "Student not found" });
    return;
  }

  const calculatedAmount =
    amount ?? (billingCycle === "yearly" ? Number(plan.yearlyPrice) : Number(plan.monthlyPrice));
  const referenceCode = generateReferenceCode();
  const id = randomUUID();
  const expiresAt = new Date(Date.now() + 15 * 60 * 1000);

  await db.insert(transactionsTable).values({
    id,
    studentId,
    studentName: student.name,
    studentEmail: student.email,
    planId,
    planName: plan.name,
    billingCycle,
    amount: String(calculatedAmount),
    currency: currency ?? plan.currency,
    paymentMethod,
    phoneNumber: phoneNumber ?? null,
    referenceCode,
    status: "pending",
  });

  res.json({
    transactionId: id,
    status: "pending",
    message: `Please confirm the payment of ${calculatedAmount} ${plan.currency} using ${getPaymentMethodLabel(paymentMethod)}. Reference: ${referenceCode}`,
    referenceCode,
    expiresAt: expiresAt.toISOString(),
  });
});

router.post("/payments/verify", async (req, res) => {
  const { transactionId, referenceCode } = req.body;

  if (!transactionId || !referenceCode) {
    res.status(400).json({ error: "transactionId and referenceCode are required" });
    return;
  }

  const [tx] = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.id, transactionId));

  if (!tx) {
    res.status(400).json({ error: "Transaction not found" });
    return;
  }

  if (tx.referenceCode !== referenceCode) {
    res.status(400).json({ error: "Invalid reference code" });
    return;
  }

  if (tx.status === "completed") {
    res.json(formatTransaction(tx));
    return;
  }

  if (tx.status === "failed") {
    res.status(400).json({ error: "Transaction already failed", failureReason: tx.failureReason });
    return;
  }

  const now = new Date();
  const [updatedTx] = await db
    .update(transactionsTable)
    .set({ status: "completed", completedAt: now, updatedAt: now })
    .where(eq(transactionsTable.id, transactionId))
    .returning();

  // Activate premium for the student
  const months = tx.billingCycle === "yearly" ? 12 : 1;
  const premiumExpiry = new Date();
  premiumExpiry.setMonth(premiumExpiry.getMonth() + months);

  await db
    .update(studentsTable)
    .set({ isPremium: true, premiumExpiresAt: premiumExpiry, updatedAt: now })
    .where(eq(studentsTable.id, tx.studentId));

  // Create subscription record
  const subStart = now;
  const subEnd = new Date(now);
  subEnd.setMonth(subEnd.getMonth() + months);

  await db.insert(subscriptionsTable).values({
    id: randomUUID(),
    studentId: tx.studentId,
    planId: tx.planId,
    planName: tx.planName,
    billingCycle: tx.billingCycle,
    status: "active",
    amount: tx.amount,
    currency: tx.currency,
    startDate: subStart,
    endDate: subEnd,
    transactionId: tx.id,
  });

  res.json(formatTransaction(updatedTx));
});

router.get("/payments/transactions", async (req, res) => {
  const { studentId, status, limit } = req.query;
  let query = db
    .select()
    .from(transactionsTable)
    .orderBy(desc(transactionsTable.createdAt))
    .$dynamic();

  const conditions = [];
  if (studentId) conditions.push(eq(transactionsTable.studentId, String(studentId)));
  if (status) conditions.push(eq(transactionsTable.status, String(status)));
  if (conditions.length) query = query.where(and(...conditions));
  if (limit) query = query.limit(Number(limit));

  const txs = await query;
  res.json(txs.map(formatTransaction));
});

router.get("/payments/transactions/:id", async (req, res) => {
  const [tx] = await db
    .select()
    .from(transactionsTable)
    .where(eq(transactionsTable.id, req.params.id));

  if (!tx) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }

  res.json(formatTransaction(tx));
});

router.get("/payments/stats", async (req, res) => {
  const [totals] = await db
    .select({
      totalRevenue: sql<number>`coalesce(sum(case when status='completed' then amount::numeric else 0 end), 0)`,
      totalTransactions: sql<number>`count(*)`,
      successfulTransactions: sql<number>`count(case when status='completed' then 1 end)`,
      failedTransactions: sql<number>`count(case when status='failed' then 1 end)`,
      pendingTransactions: sql<number>`count(case when status='pending' then 1 end)`,
    })
    .from(transactionsTable);

  const [{ activeSubscriptions }] = await db
    .select({ activeSubscriptions: sql<number>`count(*)` })
    .from(subscriptionsTable)
    .where(
      and(
        eq(subscriptionsTable.status, "active"),
        sql`end_date > now()`
      )
    );

  const methodStats = await db
    .select({
      method: transactionsTable.paymentMethod,
      amount: sql<number>`coalesce(sum(case when status='completed' then amount::numeric else 0 end),0)`,
      count: sql<number>`count(case when status='completed' then 1 end)`,
    })
    .from(transactionsTable)
    .groupBy(transactionsTable.paymentMethod);

  const planStats = await db
    .select({
      planName: transactionsTable.planName,
      amount: sql<number>`coalesce(sum(case when status='completed' then amount::numeric else 0 end),0)`,
      count: sql<number>`count(case when status='completed' then 1 end)`,
    })
    .from(transactionsTable)
    .groupBy(transactionsTable.planName);

  res.json({
    totalRevenue: Number(totals.totalRevenue),
    totalTransactions: Number(totals.totalTransactions),
    successfulTransactions: Number(totals.successfulTransactions),
    failedTransactions: Number(totals.failedTransactions),
    pendingTransactions: Number(totals.pendingTransactions),
    activeSubscriptions: Number(activeSubscriptions),
    revenueByMethod: methodStats.map((m) => ({
      method: m.method,
      amount: Number(m.amount),
      count: Number(m.count),
    })),
    revenueByPlan: planStats.map((p) => ({
      planName: p.planName,
      amount: Number(p.amount),
      count: Number(p.count),
    })),
  });
});

router.get("/payments/recent", async (req, res) => {
  const limit = req.query.limit ? Number(req.query.limit) : 10;
  const txs = await db
    .select()
    .from(transactionsTable)
    .orderBy(desc(transactionsTable.createdAt))
    .limit(limit);

  res.json(txs.map(formatTransaction));
});

function formatTransaction(tx: typeof transactionsTable.$inferSelect) {
  return {
    id: tx.id,
    studentId: tx.studentId,
    studentName: tx.studentName ?? null,
    studentEmail: tx.studentEmail ?? null,
    planId: tx.planId,
    planName: tx.planName,
    billingCycle: tx.billingCycle,
    amount: Number(tx.amount),
    currency: tx.currency,
    paymentMethod: tx.paymentMethod,
    phoneNumber: tx.phoneNumber ?? null,
    referenceCode: tx.referenceCode ?? null,
    status: tx.status,
    failureReason: tx.failureReason ?? null,
    createdAt: tx.createdAt.toISOString(),
    updatedAt: tx.updatedAt.toISOString(),
    completedAt: tx.completedAt?.toISOString() ?? null,
  };
}

export default router;
