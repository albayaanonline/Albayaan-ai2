
import { pgTable, text, boolean, timestamp } from "drizzle-orm/pg-core";

import { pgTable, text, serial, timestamp, integer } from "drizzle-orm/pg-core";
65978a1dd28f1573cfab8ea4812f26c028c063f9
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const studentsTable = pgTable("students", {

  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  studentId: text("student_id"),
  isPremium: boolean("is_premium").notNull().default(false),
  premiumExpiresAt: timestamp("premium_expires_at"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertStudentSchema = createInsertSchema(studentsTable).omit({
  createdAt: true,
  updatedAt: true,
});

  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  language: text("language").notNull().default("english"),
  plan: text("plan").notNull().default("free"),
  xp: integer("xp").notNull().default(0),
  streak: integer("streak").notNull().default(0),
  avatarUrl: text("avatar_url"),
  rank: integer("rank"),
  joinedAt: timestamp("joined_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertStudentSchema = createInsertSchema(studentsTable).omit({ id: true, joinedAt: true });65978a1dd28f1573cfab8ea4812f26c028c063f9
export type InsertStudent = z.infer<typeof insertStudentSchema>;
export type Student = typeof studentsTable.$inferSelect;
