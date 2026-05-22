import { Router, type IRouter } from "express";
import { db, behaviorLogsTable } from "@workspace/db";
import { SubmitCheckinBody, SubmitCheckinResponse } from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router: IRouter = Router();

const encouragingMessages = [
  "You showed up today, and that matters more than you know. Every small step is building something real.",
  "The fact that you checked in means you care — and that's the foundation of every good habit.",
  "Today was yours. Whatever happened, you're still here, still trying. That's the whole game.",
  "Progress isn't always visible, but it's always happening. You're further along than you feel.",
];

const tomorrowStrategies = [
  "Start tomorrow with just one thing. One. When that's done, everything else is a bonus.",
  "Give yourself permission to do less, better. Choose one priority and protect it.",
  "Tomorrow morning, spend 2 minutes writing down the single most important thing. Just one.",
  "Rest tonight without guilt. A recharged mind makes better decisions than an exhausted one.",
];

router.post("/checkin/submit", async (req, res): Promise<void> => {
  const parsed = SubmitCheckinBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { userId, dayRating, moodScore, completedTaskIds, blockers, wins } = parsed.data;

  const message = encouragingMessages[Math.floor(Math.random() * encouragingMessages.length)];
  const tomorrowStrategy = tomorrowStrategies[Math.floor(Math.random() * tomorrowStrategies.length)];

  await db.insert(behaviorLogsTable).values({
    id: randomUUID(),
    userId,
    dayRating,
    moodScore,
    completedTaskIds,
    blockers: blockers ?? null,
    wins: wins ?? null,
    aiResponse: message,
    tomorrowStrategy,
  });

  res.json(SubmitCheckinResponse.parse({
    message,
    tomorrowStrategy,
    streakDays: 1,
  }));
});

export default router;
