import { Router } from "express";
import { db, studentsTable, teachersTable, coursesTable, sessionsTable, enrollmentsTable, testimonialsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";

const router = Router();

router.get("/dashboard/stats", async (req, res) => {
  try {
    const students = await db.select().from(studentsTable);
    const teachers = await db.select().from(teachersTable);
    const courses = await db.select().from(coursesTable);
    const sessions = await db.select().from(sessionsTable);
    const activeSessions = sessions.filter(s => s.status === "in_progress").length;
    const revenue = students.reduce((acc, s) => {
      if (s.plan === "premium") return acc + 29.99;
      if (s.plan === "vip") return acc + 79.99;
      return acc;
    }, 0);
    res.json({
      totalStudents: students.length,
      totalTeachers: teachers.length,
      totalCourses: courses.length,
      totalSessions: sessions.length,
      activeSessions,
      revenue,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get dashboard stats");
    res.status(500).json({ error: "Failed to get dashboard stats" });
  }
});

router.get("/dashboard/student/:studentId", async (req, res) => {
  try {
    const studentId = parseInt(req.params.studentId);
    const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, studentId));
    if (!student) return res.status(404).json({ error: "Student not found" });
    const enrollments = await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.studentId, studentId));
    const sessions = await db.select().from(sessionsTable).where(eq(sessionsTable.studentId, studentId));
    const upcomingSessions = sessions.filter(s => s.status === "upcoming").length;
    const completedLessons = sessions.filter(s => s.status === "completed").length;
    const certificates = enrollments.filter(e => e.progress === 100).length;
    const allStudents = await db.select().from(studentsTable).orderBy(desc(studentsTable.xp));
    const rank = allStudents.findIndex(s => s.id === studentId) + 1;
    res.json({
      student: formatStudent(student),
      enrolledCourses: enrollments.length,
      completedLessons,
      xp: student.xp,
      streak: student.streak,
      upcomingSessions,
      certificates,
      rank,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get student dashboard");
    res.status(500).json({ error: "Failed to get student dashboard" });
  }
});

router.get("/dashboard/leaderboard", async (req, res) => {
  try {
    const students = await db.select().from(studentsTable);
    const sorted = [...students].sort((a, b) => b.xp - a.xp).slice(0, 10);
    res.json(sorted.map((s, i) => ({
      rank: i + 1,
      studentId: s.id,
      studentName: s.name,
      xp: s.xp,
      streak: s.streak,
      avatarUrl: s.avatarUrl ?? null,
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to get leaderboard");
    res.status(500).json({ error: "Failed to get leaderboard" });
  }
});

router.get("/dashboard/activity", async (req, res) => {
  try {
    const students = await db.select().from(studentsTable);
    const sessions = await db.select().from(sessionsTable);
    const enrollments = await db.select().from(enrollmentsTable);
    const studentMap: Record<number, typeof studentsTable.$inferSelect> = {};
    for (const s of students) studentMap[s.id] = s;
    const activities: Array<{
      id: number;
      type: string;
      message: string;
      timestamp: string;
      studentName: string;
      avatarUrl: string | null;
    }> = [];
    let idx = 0;
    for (const s of sessions.slice(-5)) {
      const student = studentMap[s.studentId];
      if (student) {
        activities.push({
          id: idx++,
          type: "session",
          message: `joined a ${s.method.replace("_", " ")} session for ${s.courseTitle}`,
          timestamp: s.createdAt?.toISOString() ?? new Date().toISOString(),
          studentName: student.name,
          avatarUrl: student.avatarUrl ?? null,
        });
      }
    }
    for (const e of enrollments.slice(-5)) {
      const student = studentMap[e.studentId];
      if (student) {
        activities.push({
          id: idx++,
          type: "enrollment",
          message: `enrolled in ${e.courseTitle}`,
          timestamp: e.enrolledAt?.toISOString() ?? new Date().toISOString(),
          studentName: student.name,
          avatarUrl: student.avatarUrl ?? null,
        });
      }
    }
    activities.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    res.json(activities.slice(0, 10));
  } catch (err) {
    req.log.error({ err }, "Failed to get activity");
    res.status(500).json({ error: "Failed to get activity" });
  }
});

router.get("/testimonials", async (req, res) => {
  try {
    const testimonials = await db.select().from(testimonialsTable);
    res.json(testimonials.map(t => ({
      id: t.id,
      studentName: t.studentName,
      studentCountry: t.studentCountry,
      content: t.content,
      rating: t.rating,
      course: t.course,
      avatarUrl: t.avatarUrl ?? null,
    })));
  } catch (err) {
    req.log.error({ err }, "Failed to get testimonials");
    res.status(500).json({ error: "Failed to get testimonials" });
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
