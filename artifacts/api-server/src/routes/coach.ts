import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, tasksTable, psychologyProfilesTable } from "@workspace/db";
import {
  GetMorningMessageParams,
  GetMorningMessageResponse,
  ChatBreakdownBody,
  ChatBreakdownResponse,
  GetNudgeParams,
  GetNudgeResponse,
} from "@workspace/api-zod";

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

  const tasks = await db.select().from(tasksTable).where(eq(tasksTable.userId, userId));
  const pendingTask = tasks.find((t) => t.status === "pending");
  const messageIdx = Math.floor(Math.random() * morningMessages.length);
  const tipIdx = Math.floor(Math.random() * energyTips.length);

  res.json(
    GetMorningMessageResponse.parse({
      message: morningMessages[messageIdx],
      energyTip: energyTips[tipIdx],
      focusTask: pendingTask?.title ?? null,
    })
  );
});

router.post("/coach/breakdown-chat", async (req, res): Promise<void> => {
  const body = ChatBreakdownBody.safeParse(req.body);
  if (!body.success) {
    res.status(400).json({ error: body.error.message });
    return;
  }

  const { taskTitle, userMessage } = body.data;
  const msg = userMessage.toLowerCase();

  let aiMessage: string;
  let steps: { id: string; label: string; estimatedMinutes: number }[];

  if (msg.includes("overwhelm") || msg.includes("too much") || msg.includes("huge") || msg.includes("too big")) {
    aiMessage = `Got it — it feels enormous right now. Let's shrink "${taskTitle}" way down. You only need to do the smallest possible piece:`;
    steps = [
      { id: "1", label: "Spend 2 min just reading/looking at what you have so far", estimatedMinutes: 2 },
      { id: "2", label: "Write 3 bullet points: what absolutely needs to happen?", estimatedMinutes: 5 },
      { id: "3", label: "Pick ONE bullet — ignore the others for now", estimatedMinutes: 1 },
      { id: "4", label: "Set a timer for 10 min and work on just that one thing", estimatedMinutes: 10 },
      { id: "5", label: "Save your work and write one sentence about what's next", estimatedMinutes: 3 },
    ];
  } else if (
    msg.includes("don't know") ||
    msg.includes("unclear") ||
    msg.includes("where to start") ||
    msg.includes("confused") ||
    msg.includes("not sure")
  ) {
    aiMessage = `Unclear starting points are genuinely the hardest. Here's a concrete first move for "${taskTitle}" that removes the ambiguity:`;
    steps = [
      { id: "1", label: "Open a blank doc and title it with today's date", estimatedMinutes: 1 },
      { id: "2", label: "Brain dump everything you know about this (no editing allowed)", estimatedMinutes: 5 },
      { id: "3", label: "Circle the most important item from your brain dump", estimatedMinutes: 2 },
      { id: "4", label: "Work on just that item for 20 focused minutes", estimatedMinutes: 20 },
      { id: "5", label: "Write one sentence: what's the very next thing after this?", estimatedMinutes: 3 },
    ];
  } else if (
    msg.includes("boring") ||
    msg.includes("motivat") ||
    msg.includes("don't want") ||
    msg.includes("dread") ||
    msg.includes("hate")
  ) {
    aiMessage = `Boredom is a real blocker — your brain needs novelty. Let's gamify "${taskTitle}" a little so it's less painful:`;
    steps = [
      { id: "1", label: "Challenge: can you finish the first part in under 10 minutes?", estimatedMinutes: 10 },
      { id: "2", label: "Do the most interesting part first, not the logical one", estimatedMinutes: 15 },
      { id: "3", label: "Put on music that pairs well with focused work", estimatedMinutes: 2 },
      { id: "4", label: "Take a genuine 5-min break — step away completely", estimatedMinutes: 5 },
      { id: "5", label: "Finish remaining pieces — they'll feel smaller now", estimatedMinutes: 15 },
    ];
  } else if (
    msg.includes("perfect") ||
    msg.includes("good enough") ||
    msg.includes("afraid") ||
    msg.includes("wrong") ||
    msg.includes("mess")
  ) {
    aiMessage = `Perfectionism sneaks up on everyone. Here's a "done is better than perfect" roadmap for "${taskTitle}":`;
    steps = [
      { id: "1", label: "Write your definition of 'done enough' before you start", estimatedMinutes: 3 },
      { id: "2", label: "Make a rough first draft — explicitly label it DRAFT", estimatedMinutes: 15 },
      { id: "3", label: "Step away for 5 minutes (mandatory reset)", estimatedMinutes: 5 },
      { id: "4", label: "Make exactly 3 improvements — no more, no less", estimatedMinutes: 10 },
      { id: "5", label: "Ship it / submit it / mark it done — you're allowed", estimatedMinutes: 2 },
    ];
  } else {
    aiMessage = `Here's a gentle, low-pressure approach to "${taskTitle}" that should keep you moving forward without burning out:`;
    steps = [
      { id: "1", label: "Set up your space — close distracting tabs, get water", estimatedMinutes: 3 },
      { id: "2", label: "Read through any relevant notes or context you have", estimatedMinutes: 5 },
      { id: "3", label: "Do the core work — the main meat of the task", estimatedMinutes: 20 },
      { id: "4", label: "Review and make small tweaks where needed", estimatedMinutes: 7 },
      { id: "5", label: "Wrap up and note what still remains (if anything)", estimatedMinutes: 5 },
    ];
  }

  res.json(
    ChatBreakdownResponse.parse({
      aiMessage,
      steps,
      isComplete: true,
      followUpQuestion: null,
    })
  );
});

router.get("/coach/nudge/:userId", async (req, res): Promise<void> => {
  const params = GetNudgeParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const userId = getParam(params.data.userId);

  const [profile] = await db
    .select()
    .from(psychologyProfilesTable)
    .where(eq(psychologyProfilesTable.userId, userId));

  const hour = new Date().getHours();
  const isMorning = hour >= 5 && hour < 12;
  const isAfternoon = hour >= 12 && hour < 17;

  let message: string;
  let type: string;

  if (profile) {
    if (profile.blockagePattern === "overwhelm") {
      message = isMorning
        ? "You don't need to do everything today. Just find the one thing that would make today feel like a win."
        : "Still feeling overwhelmed? Pick the smallest possible next action — even 10 minutes counts.";
      type = "encouragement";
    } else if (profile.blockagePattern === "unclear") {
      message = "Unclear where to start? Spend 3 minutes just writing down what you know about the task. That's your start.";
      type = "reminder";
    } else if (profile.motivationStyle === "deadlines") {
      message = isMorning
        ? "No deadline today? Create one. Pick a time by which you'll finish the first task — then treat it like it's real."
        : "What's the cost of not finishing this today? Sometimes the answer provides its own motivation.";
      type = "insight";
    } else if (profile.energyPeak === "morning" && isAfternoon) {
      message = "Your energy naturally dips in the afternoon. Use this time for admin, reviews, or lighter tasks — not deep work.";
      type = "insight";
    } else if (profile.energyPeak === "late_night" && isMorning) {
      message = "Not a morning person? That's valid. Do low-stakes tasks now and protect the evening for the hard stuff.";
      type = "encouragement";
    } else if (profile.routineStance === "short_lived") {
      message = "Three days in a row is enough to call it a streak. Keep the chain going — just today.";
      type = "encouragement";
    } else {
      message = "One step, then another. That's all it ever is.";
      type = "encouragement";
    }
  } else {
    const options = [
      { message: "What's the smallest version of your hardest task? Start there.", type: "encouragement" },
      { message: "Momentum beats motivation every time. Start something — anything.", type: "insight" },
      { message: "You've handled hard days before. Today is no different.", type: "encouragement" },
    ];
    const pick = options[hour % options.length];
    message = pick.message;
    type = pick.type;
  }

  res.json(
    GetNudgeResponse.parse({
      message,
      type,
      priority: 1,
      dismissable: true,
    })
  );
});

export default router;
