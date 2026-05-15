import { Router } from "express";
import { db, coursesTable, enrollmentsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";

const router = Router();

router.get("/courses", async (req, res) => {
  try {
    const { category, language, teacherId } = req.query;
    let query = db.select().from(coursesTable);
    const conditions = [];
    if (category) conditions.push(eq(coursesTable.category, category as string));
    if (language) conditions.push(eq(coursesTable.language, language as string));
    if (teacherId) conditions.push(eq(coursesTable.teacherId, parseInt(teacherId as string)));
    const courses = conditions.length > 0
      ? await db.select().from(coursesTable).where(conditions.reduce((a, b) => sql`${a} AND ${b}`))
      : await db.select().from(coursesTable);
    res.json(courses.map(formatCourse));
  } catch (err) {
    req.log.error({ err }, "Failed to list courses");
    res.status(500).json({ error: "Failed to list courses" });
  }
});

router.get("/courses/featured", async (req, res) => {
  try {
    const courses = await db.select().from(coursesTable).where(eq(coursesTable.isFeatured, true));
    res.json(courses.map(formatCourse));
  } catch (err) {
    req.log.error({ err }, "Failed to get featured courses");
    res.status(500).json({ error: "Failed to get featured courses" });
  }
});

router.get("/courses/categories", async (req, res) => {
  try {
    const courses = await db.select().from(coursesTable);
    const categoryMap: Record<string, number> = {};
    for (const c of courses) {
      categoryMap[c.category] = (categoryMap[c.category] || 0) + 1;
    }
    const iconMap: Record<string, string> = {
      "English": "languages",
      "Quran": "book-open",
      "Business": "briefcase",
      "Programming": "code-2",
      "Graphic Design": "palette",
      "Mathematics": "calculator",
      "Science": "flask-conical",
      "Arabic": "globe",
    };
    const categories = Object.entries(categoryMap).map(([name, count]) => ({
      name,
      count,
      icon: iconMap[name] || "book",
    }));
    res.json(categories);
  } catch (err) {
    req.log.error({ err }, "Failed to get categories");
    res.status(500).json({ error: "Failed to get categories" });
  }
});

router.get("/courses/:id", async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, id));
    if (!course) return res.status(404).json({ error: "Course not found" });
    res.json(formatCourse(course));
  } catch (err) {
    req.log.error({ err }, "Failed to get course");
    res.status(500).json({ error: "Failed to get course" });
  }
});

router.post("/courses", async (req, res) => {
  try {
    const [course] = await db.insert(coursesTable).values(req.body).returning();
    res.status(201).json(formatCourse(course));
  } catch (err) {
    req.log.error({ err }, "Failed to create course");
    res.status(500).json({ error: "Failed to create course" });
  }
});

router.get("/enrollments", async (req, res) => {
  try {
    const { studentId } = req.query;
    const enrollments = studentId
      ? await db.select().from(enrollmentsTable).where(eq(enrollmentsTable.studentId, parseInt(studentId as string)))
      : await db.select().from(enrollmentsTable);
    res.json(enrollments.map(formatEnrollment));
  } catch (err) {
    req.log.error({ err }, "Failed to list enrollments");
    res.status(500).json({ error: "Failed to list enrollments" });
  }
});

router.post("/enrollments", async (req, res) => {
  try {
    const { studentId, courseId } = req.body;
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId));
    if (!course) return res.status(404).json({ error: "Course not found" });
    const [enrollment] = await db.insert(enrollmentsTable).values({
      studentId,
      courseId,
      courseTitle: course.title,
      progress: 0,
    }).returning();
    res.status(201).json(formatEnrollment(enrollment));
  } catch (err) {
    req.log.error({ err }, "Failed to create enrollment");
    res.status(500).json({ error: "Failed to create enrollment" });
  }
});

function formatCourse(c: typeof coursesTable.$inferSelect) {
  return {
    id: c.id,
    title: c.title,
    description: c.description,
    category: c.category,
    language: c.language,
    teacherId: c.teacherId,
    teacherName: c.teacherName,
    duration: c.duration,
    level: c.level,
    price: c.price,
    thumbnailUrl: c.thumbnailUrl,
    isFeatured: c.isFeatured,
    enrolledCount: c.enrolledCount,
    rating: c.rating,
  };
}

function formatEnrollment(e: typeof enrollmentsTable.$inferSelect) {
  return {
    id: e.id,
    studentId: e.studentId,
    courseId: e.courseId,
    courseTitle: e.courseTitle,
    enrolledAt: e.enrolledAt?.toISOString(),
    progress: e.progress,
    completedAt: e.completedAt?.toISOString() ?? null,
  };
}

export default router;
