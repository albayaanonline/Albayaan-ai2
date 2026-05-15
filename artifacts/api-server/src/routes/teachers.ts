import { Router } from "express";
import { db, teachersTable } from "@workspace/db";
import { eq } from "drizzle-orm";

const router = Router();

router.get("/teachers", async (req, res) => {
  try {
    const teachers = await db.select().from(teachersTable);
    res.json(teachers.map(formatTeacher));
  } catch (err) {
    req.log.error({ err }, "Failed to list teachers");
    res.status(500).json({ error: "Failed to list teachers" });
  }
});

router.get("/teachers/featured", async (req, res) => {
  try {
    const teachers = await db.select().from(teachersTable).where(eq(teachersTable.isFeatured, true));
    res.json(teachers.map(formatTeacher));
  } catch (err) {
    req.log.error({ err }, "Failed to get featured teachers");
    res.status(500).json({ error: "Failed to get featured teachers" });
  }
});

router.get("/teachers/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [teacher] = await db.select().from(teachersTable).where(eq(teachersTable.id, id));
    if (!teacher) return res.status(404).json({ error: "Teacher not found" });
    res.json(formatTeacher(teacher));
  } catch (err) {
    req.log.error({ err }, "Failed to get teacher");
    res.status(500).json({ error: "Failed to get teacher" });
  }
});

function formatTeacher(t: typeof teachersTable.$inferSelect) {
  return {
    id: t.id,
    name: t.name,
    subject: t.subject,
    languages: t.languages,
    rating: t.rating,
    experience: t.experience,
    avatarUrl: t.avatarUrl,
    bio: t.bio,
    learningMethods: t.learningMethods,
    isFeatured: t.isFeatured,
    totalStudents: t.totalStudents,
    reviewCount: t.reviewCount,
  };
}

export default router;
