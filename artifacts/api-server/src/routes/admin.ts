import { Router } from "express";
import { db } from "@workspace/db";
import { transactionsTable, studentsTable, subscriptionsTable } from "@workspace/db";
import { eq, desc, sql, and } from "drizzle-orm";

const router = Router();

router.get("/admin/payments", async (req, res) => {
  const { status, method, page = "1", limit = "20" } = req.query;
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const offset = (pageNum - 1) * limitNum;

  let query = db
    .select()
    .from(transactionsTable)
    .orderBy(desc(transactionsTable.createdAt))
    .$dynamic();

  const conditions = [];
  if (status) conditions.push(eq(transactionsTable.status, String(status)));
  if (method) conditions.push(eq(transactionsTable.paymentMethod, String(method)));
  if (conditions.length) query = query.where(and(...conditions));

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(transactionsTable);

  const txs = await query.limit(limitNum).offset(offset);

  res.json({
    data: txs.map((tx) => ({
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
    })),
    total: Number(count),
    page: pageNum,
    limit: limitNum,
  });
});

router.get("/admin/stats", async (req, res) => {
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

  const [totals] = await db
    .select({
      totalStudents: sql<number>`count(distinct id)`,
      premiumStudents: sql<number>`count(case when is_premium=true then 1 end)`,
    })
    .from(studentsTable);

  const [revenue] = await db
    .select({
      totalRevenue: sql<number>`coalesce(sum(case when status='completed' then amount::numeric else 0 end),0)`,
      monthlyRevenue: sql<number>`coalesce(sum(case when status='completed' and created_at >= ${startOfMonth} then amount::numeric else 0 end),0)`,
      totalTransactions: sql<number>`count(*)`,
      successfulTransactions: sql<number>`count(case when status='completed' then 1 end)`,
    })
    .from(transactionsTable);

  const successRate =
    Number(revenue.totalTransactions) > 0
      ? Math.round(
          (Number(revenue.successfulTransactions) / Number(revenue.totalTransactions)) * 100
        )
      : 0;

  const [topPlanRow] = await db
    .select({
      planName: transactionsTable.planName,
      count: sql<number>`count(*)`,
    })
    .from(transactionsTable)
    .where(eq(transactionsTable.status, "completed"))
    .groupBy(transactionsTable.planName)
    .orderBy(desc(sql`count(*)`))
    .limit(1);

  const recentActivity = await db
    .select()
    .from(transactionsTable)
    .orderBy(desc(transactionsTable.createdAt))
    .limit(5);

  res.json({
    totalStudents: Number(totals.totalStudents),
    premiumStudents: Number(totals.premiumStudents),
    totalRevenue: Number(revenue.totalRevenue),
    monthlyRevenue: Number(revenue.monthlyRevenue),
    totalTransactions: Number(revenue.totalTransactions),
    successRate,
    topPlan: topPlanRow?.planName ?? null,
    recentActivity: recentActivity.map((tx) => ({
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
    })),
  });
});

router.get("/admin/students", async (req, res) => {
  const { page = "1", limit = "20" } = req.query;
  const pageNum = Number(page);
  const limitNum = Number(limit);
  const offset = (pageNum - 1) * limitNum;

  const [{ count }] = await db
    .select({ count: sql<number>`count(*)` })
    .from(studentsTable);

  const students = await db
    .select()
    .from(studentsTable)
    .orderBy(desc(studentsTable.createdAt))
    .limit(limitNum)
    .offset(offset);

  res.json({
    data: students.map((s) => ({
      id: s.id,
      name: s.name,
      email: s.email,
      phone: s.phone,
      studentId: s.studentId ?? null,
      isPremium: s.isPremium,
      premiumExpiresAt: s.premiumExpiresAt?.toISOString() ?? null,
      createdAt: s.createdAt.toISOString(),
    })),
    total: Number(count),
    page: pageNum,
    limit: limitNum,
  });
});

router.patch("/admin/payments/:id/status", async (req, res) => {
  const { status, failureReason } = req.body;
  const now = new Date();

  const updates: Record<string, unknown> = { status, updatedAt: now };
  if (failureReason) updates.failureReason = failureReason;
  if (status === "completed") updates.completedAt = now;

  const [tx] = await db
    .update(transactionsTable)
    .set(updates)
    .where(eq(transactionsTable.id, req.params.id))
    .returning();

  if (!tx) {
    res.status(404).json({ error: "Transaction not found" });
    return;
  }

  if (status === "completed") {
    const months = tx.billingCycle === "yearly" ? 12 : 1;
    const premiumExpiry = new Date();
    premiumExpiry.setMonth(premiumExpiry.getMonth() + months);

    await db
      .update(studentsTable)
      .set({ isPremium: true, premiumExpiresAt: premiumExpiry, updatedAt: now })
      .where(eq(studentsTable.id, tx.studentId));
  }

  res.json({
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
  });
});

export default router;
