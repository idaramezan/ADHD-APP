import { pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const psychologyProfilesTable = pgTable("psychology_profiles", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull().unique(),
  energyPeak: text("energy_peak").notNull(),
  motivationStyle: text("motivation_style").notNull(),
  blockagePattern: text("blockage_pattern").notNull(),
  deadlineRelationship: text("deadline_relationship").notNull(),
  routineStance: text("routine_stance").notNull(),
  progressPreference: text("progress_preference").notNull(),
  rewardStyle: text("reward_style").notNull(),
  selfTalkPattern: text("self_talk_pattern").notNull(),
  desiredFeeling: text("desired_feeling").notNull(),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const insertPsychologyProfileSchema = createInsertSchema(psychologyProfilesTable).omit({ createdAt: true });
export type InsertPsychologyProfile = z.infer<typeof insertPsychologyProfileSchema>;
export type PsychologyProfile = typeof psychologyProfilesTable.$inferSelect;
