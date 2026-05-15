import { Router } from "express";
import { db, plansTable, studentsTable } from "@workspace/db";

const router = Router();

router.get("/plans", async (req, res) => {
  try {
    const plans = await db.select().from(plansTable);
    res.json(plans.map(p => ({
      id: p.id,
      name: p.name,
      price: p.price,
      billingPeriod: p.billingPeriod,
      features: p.features,
      isFeatured: p.isFeatured,
      maxTeachers: p.maxTeachers ?? null,
      maxSessions: p.maxSessions ?? null,
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to list plans");
    res.status(500).json({ error: "Failed to list plans" });
  }
});

router.get("/admin/stats", async (req, res) => {
  try {
    const students = await db.select().from(studentsTable);
    const now = new Date();
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const newStudents = students.filter(s => s.joinedAt && s.joinedAt >= thisMonth).length;
    const premiumCount = students.filter(s => s.plan === "premium").length;
    const vipCount = students.filter(s => s.plan === "vip").length;
    const revenue = premiumCount * 29.99 + vipCount * 79.99;
    res.json({
      totalStudents: students.length,
      totalTeachers: 5,
      totalCourses: 10,
      totalRevenue: revenue,
      activeSubscriptions: premiumCount + vipCount,
      newStudentsThisMonth: newStudents,
      sessionsThisMonth: 0,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get admin stats");
    res.status(500).json({ error: "Failed to get admin stats" });
  }
});

export default router;
