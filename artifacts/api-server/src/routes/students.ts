import { Router } from "express";
import { db } from "@workspace/db";
import { studentsTable, subscriptionsTable } from "@workspace/db";
import { eq, and, gte } from "drizzle-orm";
import { randomUUID } from "crypto";

const router = Router();

router.post("/students", async (req, res) => {
  const { name, email, phone, studentId } = req.body;

  if (!name || !email || !phone) {
    res.status(400).json({ error: "name, email, and phone are required" });
    return;
  }

  const id = randomUUID();
  const [student] = await db
    .insert(studentsTable)
    .values({
      id,
      name,
      email,
      phone,
      studentId: studentId ?? null,
      isPremium: false,
    })
    .returning();

  res.status(201).json({
    id: student.id,
    name: student.name,
    email: student.email,
    phone: student.phone,
    studentId: student.studentId ?? null,
    isPremium: student.isPremium,
    premiumExpiresAt: student.premiumExpiresAt?.toISOString() ?? null,
    createdAt: student.createdAt.toISOString(),
  });
});

router.get("/students/:id", async (req, res) => {
  const [student] = await db
    .select()
    .from(studentsTable)
    .where(eq(studentsTable.id, req.params.id));

  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json({
    id: student.id,
    name: student.name,
    email: student.email,
    phone: student.phone,
    studentId: student.studentId ?? null,
    isPremium: student.isPremium,
    premiumExpiresAt: student.premiumExpiresAt?.toISOString() ?? null,
    createdAt: student.createdAt.toISOString(),
  });
});

router.patch("/students/:id", async (req, res) => {
  const updates: Record<string, unknown> = {};
  if (req.body.name !== undefined) updates.name = req.body.name;
  if (req.body.email !== undefined) updates.email = req.body.email;
  if (req.body.phone !== undefined) updates.phone = req.body.phone;
  if (req.body.isPremium !== undefined) updates.isPremium = req.body.isPremium;
  updates.updatedAt = new Date();

  const [student] = await db
    .update(studentsTable)
    .set(updates)
    .where(eq(studentsTable.id, req.params.id))
    .returning();

  if (!student) {
    res.status(404).json({ error: "Student not found" });
    return;
  }

  res.json({
    id: student.id,
    name: student.name,
    email: student.email,
    phone: student.phone,
    studentId: student.studentId ?? null,
    isPremium: student.isPremium,
    premiumExpiresAt: student.premiumExpiresAt?.toISOString() ?? null,
    createdAt: student.createdAt.toISOString(),
  });
});

router.get("/students/:id/subscription", async (req, res) => {
  const now = new Date();
  const [sub] = await db
    .select()
    .from(subscriptionsTable)
    .where(
      and(
        eq(subscriptionsTable.studentId, req.params.id),
        eq(subscriptionsTable.status, "active"),
        gte(subscriptionsTable.endDate, now)
      )
    )
    .orderBy(subscriptionsTable.endDate);

  if (!sub) {
    res.status(404).json({ error: "No active subscription" });
    return;
  }

  res.json({
    id: sub.id,
    studentId: sub.studentId,
    planId: sub.planId,
    planName: sub.planName,
    billingCycle: sub.billingCycle,
    status: sub.status,
    startDate: sub.startDate.toISOString(),
    endDate: sub.endDate.toISOString(),
    amount: sub.amount ? Number(sub.amount) : null,
    currency: sub.currency,
  });
});
import { db, studentsTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/students", async (req, res) => {
  try {
    const students = await db.select().from(studentsTable);
    res.json(students.map(formatStudent));
  } catch (err) {
    req.log.error({ err }, "Failed to list students");
    res.status(500).json({ error: "Failed to list students" });
  }
});

router.post("/students", async (req, res) => {
  try {
    const [student] = await db.insert(studentsTable).values(req.body).returning();
    res.status(201).json(formatStudent(student));
  } catch (err) {
    req.log.error({ err }, "Failed to create student");
    res.status(500).json({ error: "Failed to create student" });
  }
});

router.get("/students/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, id));
    if (!student) return res.status(404).json({ error: "Student not found" });
    res.json(formatStudent(student));
  } catch (err) {
    req.log.error({ err }, "Failed to get student");
    res.status(500).json({ error: "Failed to get student" });
  }
});

router.patch("/students/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [student] = await db.update(studentsTable).set(req.body).where(eq(studentsTable.id, id)).returning();
    if (!student) return res.status(404).json({ error: "Student not found" });
    res.json(formatStudent(student));
  } catch (err) {
    req.log.error({ err }, "Failed to update student");
    res.status(500).json({ error: "Failed to update student" });
  }
});

function formatStudent(s: typeof studentsTable.$inferSelect) {
  return {
    id: s.id,
    name: s.name,
    email: s.email,
    language: s.language,
    plan: s.plan,
    xp: s.xp,
    streak: s.streak,
    joinedAt: s.joinedAt?.toISOString(),
    avatarUrl: s.avatarUrl ?? null,
    rank: s.rank ?? null,
  };
}
export default router;
