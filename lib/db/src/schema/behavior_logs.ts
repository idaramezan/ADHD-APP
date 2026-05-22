import { pgTable, text, integer, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const behaviorLogsTable = pgTable("behavior_logs", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  dayRating: integer("day_rating").notNull(),
  moodScore: integer("mood_score").notNull(),
  completedTaskIds: text("completed_task_ids").array().notNull().default([]),
  blockers: text("blockers"),
  wins: text("wins"),
  aiResponse: text("ai_response"),
  tomorrowStrategy: text("tomorrow_strategy"),
  loggedAt: timestamp("logged_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertBehaviorLogSchema = createInsertSchema(behaviorLogsTable).omit({ loggedAt: true });
export type InsertBehaviorLog = z.infer<typeof insertBehaviorLogSchema>;
export type BehaviorLog = typeof behaviorLogsTable.$inferSelect;
