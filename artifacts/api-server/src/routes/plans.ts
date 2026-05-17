import { Router } from "express";
import { db } from "@workspace/db";
import { plansTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/plans", async (req, res) => {
  const plans = await db
    .select()
    .from(plansTable)
    .where(eq(plansTable.isActive, true))
    .orderBy(plansTable.sortOrder);

  res.json(
    plans.map((p) => ({
      id: p.id,
      name: p.name,
      description: p.description,
      monthlyPrice: Number(p.monthlyPrice),
      yearlyPrice: Number(p.yearlyPrice),
      currency: p.currency,
      features: p.features as string[],
      isPopular: p.isPopular,
      maxCourses: p.maxCourses ?? null,
      badge: p.badge ?? null,
    }))
  );
});

router.get("/plans/:id", async (req, res) => {
  const [plan] = await db
    .select()
    .from(plansTable)
    .where(eq(plansTable.id, req.params.id));

  if (!plan) {
    res.status(404).json({ error: "Plan not found" });
    return;
  }

  res.json({
    id: plan.id,
    name: plan.name,
    description: plan.description,
    monthlyPrice: Number(plan.monthlyPrice),
    yearlyPrice: Number(plan.yearlyPrice),
    currency: plan.currency,
    features: plan.features as string[],
    isPopular: plan.isPopular,
    maxCourses: plan.maxCourses ?? null,
    badge: plan.badge ?? null,
  });
});

export default router;
