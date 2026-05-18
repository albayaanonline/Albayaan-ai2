import { pgTable, text, serial, timestamp, integer, boolean, real } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const teachersTable = pgTable("teachers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  subject: text("subject").notNull(),
  languages: text("languages").array().notNull().default([]),
  rating: real("rating").notNull().default(4.8),
  experience: text("experience").notNull(),
  avatarUrl: text("avatar_url").notNull(),
  bio: text("bio").notNull(),
  learningMethods: text("learning_methods").array().notNull().default([]),
  isFeatured: boolean("is_featured").notNull().default(false),
  totalStudents: integer("total_students").notNull().default(0),
  reviewCount: integer("review_count").notNull().default(0),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertTeacherSchema = createInsertSchema(teachersTable).omit({ id: true, createdAt: true });
export type InsertTeacher = z.infer<typeof insertTeacherSchema>;
export type Teacher = typeof teachersTable.$inferSelect;
