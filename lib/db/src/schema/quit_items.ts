import { pgTable, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const quitItemsTable = pgTable("quit_items", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  title: text("title").notNull(),
  reason: text("reason"),
  streak: integer("streak").notNull().default(0),
  successToday: boolean("success_today"),
  lastLoggedDate: text("last_logged_date"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow().$onUpdate(() => new Date()),
});

export const insertQuitItemSchema = createInsertSchema(quitItemsTable).omit({ createdAt: true, updatedAt: true });
export type InsertQuitItem = z.infer<typeof insertQuitItemSchema>;
export type QuitItem = typeof quitItemsTable.$inferSelect;

export const quitLogsTable = pgTable("quit_logs", {
  id: text("id").primaryKey(),
  quitItemId: text("quit_item_id").notNull(),
  success: boolean("success").notNull(),
  note: text("note"),
  loggedAt: timestamp("logged_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertQuitLogSchema = createInsertSchema(quitLogsTable).omit({ loggedAt: true });
export type InsertQuitLog = z.infer<typeof insertQuitLogSchema>;
export type QuitLog = typeof quitLogsTable.$inferSelect;
