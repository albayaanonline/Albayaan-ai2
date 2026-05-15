import { Router } from "express";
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
