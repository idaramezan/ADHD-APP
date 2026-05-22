import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, tasksTable, psychologyProfilesTable } from "@workspace/db";
import { GetMorningMessageParams, GetMorningMessageResponse } from "@workspace/api-zod";

const router: IRouter = Router();

function getParam(val: string | string[]): string {
  return Array.isArray(val) ? val[0] : val;
}

const morningMessages = [
  "Good morning. You don't have to do everything today — just the next right thing.",
  "Today is a fresh page. You get to decide what goes on it.",
  "You've made it to another day. That's already something. Let's see what we can do with it.",
  "No pressure to be perfect. Just show up, do what you can, and let that be enough.",
  "One thing at a time. That's all anyone can really do. Let's start there.",
];

const energyTips = [
  "Try tackling your hardest task first, while your energy is freshest.",
  "If you feel scattered, spend 5 minutes writing down everything on your mind.",
  "Short bursts work — try 25 minutes on, 5 minutes off.",
  "Movement helps focus. Even a quick stretch can reset your brain.",
  "Don't wait to feel ready. Starting creates momentum, not the other way around.",
];

router.get("/coach/morning-message/:userId", async (req, res): Promise<void> => {
  const params = GetMorningMessageParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const userId = getParam(params.data.userId);

  const tasks = await db.select().from(tasksTable).where(
    eq(tasksTable.userId, userId)
  );

  const pendingTask = tasks.find(t => t.status === "pending");
  const messageIdx = Math.floor(Math.random() * morningMessages.length);
  const tipIdx = Math.floor(Math.random() * energyTips.length);

  res.json(GetMorningMessageResponse.parse({
    message: morningMessages[messageIdx],
    energyTip: energyTips[tipIdx],
    focusTask: pendingTask?.title ?? null,
  }));
});

export default router;
