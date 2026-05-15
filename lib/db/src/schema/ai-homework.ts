import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const aiHomeworkChecksTable = pgTable("ai_homework_checks", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull(),
  subject: text("subject").notNull(),
  question: text("question").notNull(),
  studentAnswer: text("student_answer").notNull(),
  aiScore: integer("ai_score").notNull().default(0),
  aiFeedback: text("ai_feedback").notNull(),
  corrections: text("corrections").array().notNull().default([]),
  language: text("language").notNull().default("english"),
  checkedAt: timestamp("checked_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertAiHomeworkCheckSchema = createInsertSchema(aiHomeworkChecksTable).omit({ id: true, checkedAt: true });
export type InsertAiHomeworkCheck = z.infer<typeof insertAiHomeworkCheckSchema>;
export type AiHomeworkCheck = typeof aiHomeworkChecksTable.$inferSelect;
