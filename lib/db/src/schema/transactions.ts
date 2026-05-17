import { pgTable, text, numeric, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const transactionsTable = pgTable("transactions", {
  id: text("id").primaryKey(),
  studentId: text("student_id").notNull(),
  studentName: text("student_name"),
  studentEmail: text("student_email"),
  planId: text("plan_id").notNull(),
  planName: text("plan_name").notNull(),
  billingCycle: text("billing_cycle").notNull(), // monthly | yearly
  amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
  currency: text("currency").notNull().default("USD"),
  paymentMethod: text("payment_method").notNull(), // evc_plus | zaad | sahal | premier_bank
  phoneNumber: text("phone_number"),
  referenceCode: text("reference_code"),
  status: text("status").notNull().default("pending"), // pending | completed | failed | refunded
  failureReason: text("failure_reason"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
  completedAt: timestamp("completed_at"),
});

export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({
  createdAt: true,
  updatedAt: true,
});
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactionsTable.$inferSelect;
