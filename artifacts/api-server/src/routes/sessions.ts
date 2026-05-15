import { Router } from "express";
import { db, sessionsTable } from "@workspace/db";
import { eq, gte } from "drizzle-orm";

const router = Router();

router.get("/sessions", async (req, res) => {
  try {
    const { studentId, teacherId } = req.query;
    let sessions;
    if (studentId) {
      sessions = await db.select().from(sessionsTable).where(eq(sessionsTable.studentId, parseInt(studentId as string)));
    } else if (teacherId) {
      sessions = await db.select().from(sessionsTable).where(eq(sessionsTable.teacherId, parseInt(teacherId as string)));
    } else {
      sessions = await db.select().from(sessionsTable);
    }
    res.json(sessions.map(formatSession));
  } catch (err) {
    req.log.error({ err }, "Failed to list sessions");
    res.status(500).json({ error: "Failed to list sessions" });
  }
});

router.get("/sessions/upcoming", async (req, res) => {
  try {
    const { studentId } = req.query;
    const now = new Date();
    let sessions;
    if (studentId) {
      sessions = await db.select().from(sessionsTable)
        .where(eq(sessionsTable.studentId, parseInt(studentId as string)));
    } else {
      sessions = await db.select().from(sessionsTable).where(gte(sessionsTable.scheduledAt, now));
    }
    const upcoming = sessions.filter(s => s.status === "upcoming" || s.status === "in_progress");
    res.json(upcoming.map(formatSession));
  } catch (err) {
    req.log.error({ err }, "Failed to get upcoming sessions");
    res.status(500).json({ error: "Failed to get upcoming sessions" });
  }
});

router.post("/sessions", async (req, res) => {
  try {
    const body = { ...req.body, scheduledAt: new Date(req.body.scheduledAt) };
    const [session] = await db.insert(sessionsTable).values(body).returning();
    res.status(201).json(formatSession(session));
  } catch (err) {
    req.log.error({ err }, "Failed to create session");
    res.status(500).json({ error: "Failed to create session" });
  }
});

router.get("/sessions/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [session] = await db.select().from(sessionsTable).where(eq(sessionsTable.id, id));
    if (!session) return res.status(404).json({ error: "Session not found" });
    res.json(formatSession(session));
  } catch (err) {
    req.log.error({ err }, "Failed to get session");
    res.status(500).json({ error: "Failed to get session" });
  }
});

function formatSession(s: typeof sessionsTable.$inferSelect) {
  return {
    id: s.id,
    studentId: s.studentId,
    teacherId: s.teacherId,
    teacherName: s.teacherName,
    courseId: s.courseId,
    courseTitle: s.courseTitle,
    method: s.method,
    scheduledAt: s.scheduledAt?.toISOString(),
    status: s.status,
    durationMinutes: s.durationMinutes,
  };
}

export default router;
