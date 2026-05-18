import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const aiLessonsTable = pgTable("ai_lessons", {
  id: serial("id").primaryKey(),
  topic: text("topic").notNull(),
  subject: text("subject").notNull(),
  language: text("language").notNull().default("english"),
  content: text("content").notNull(),
  script: text("script").notNull(),
  summary: text("summary").notNull(),
  keyPoints: text("key_points").array().notNull().default([]),
  teacherPersona: text("teacher_persona"),
  studentId: integer("student_id").notNull(),
  generatedAt: timestamp("generated_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAiLessonSchema = createInsertSchema(aiLessonsTable).omit({ id: true, generatedAt: true });
export type InsertAiLesson = z.infer<typeof insertAiLessonSchema>;
export type AiLesson = typeof aiLessonsTable.$inferSelect;
