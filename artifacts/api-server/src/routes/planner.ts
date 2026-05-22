import { Router, type IRouter } from "express";
import { eq, and } from "drizzle-orm";
import { db, tasksTable, habitsTable, habitLogsTable, quitItemsTable, quitLogsTable, behaviorLogsTable } from "@workspace/db";
import {
  GetTodayPlanParams,
  GetTodayPlanResponse,
  GetWeeklySummaryParams,
  GetWeeklySummaryResponse,
  CompleteTaskParams,
  CompleteTaskResponse,
  SkipTaskParams,
  SkipTaskResponse,
  BreakdownTaskParams,
  BreakdownTaskResponse,
  LogHabitParams,
  LogHabitBody,
  LogHabitResponse,
  LogQuitItemParams,
  LogQuitItemBody,
  LogQuitItemResponse,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router: IRouter = Router();

function getParam(val: string | string[]): string {
  return Array.isArray(val) ? val[0] : val;
}

function todayStr() {
  return new Date().toISOString().split("T")[0];
}

router.get("/planner/today/:userId", async (req, res): Promise<void> => {
  const params = GetTodayPlanParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const userId = getParam(params.data.userId);

  const tasks = await db.select().from(tasksTable).where(
    and(eq(tasksTable.userId, userId), eq(tasksTable.status, "pending"))
  );

  const habits = await db.select().from(habitsTable).where(eq(habitsTable.userId, userId));
  const quitItems = await db.select().from(quitItemsTable).where(eq(quitItemsTable.userId, userId));

  const todayTasks = tasks.slice(0, 3);

  res.json(GetTodayPlanResponse.parse({
    userId,
    date: todayStr(),
    tasks: todayTasks.map(t => ({
      id: t.id,
      goalId: t.goalId ?? null,
      userId: t.userId,
      title: t.title,
      description: t.description ?? null,
      status: t.status as "pending" | "completed" | "skipped",
      priority: t.priority,
      dueDate: t.dueDate ?? null,
      completedAt: t.completedAt ?? null,
    })),
    habits: habits.map(h => ({
      id: h.id,
      userId: h.userId,
      title: h.title,
      frequency: h.frequency,
      streak: h.streak,
      completedToday: h.completedToday,
    })),
    quitItems: quitItems.map(q => ({
      id: q.id,
      userId: q.userId,
      title: q.title,
      reason: q.reason ?? null,
      streak: q.streak,
      successToday: q.successToday ?? null,
    })),
    tasksCompleted: tasks.filter(t => t.status === "completed").length,
    tasksTotal: tasks.length,
  }));
});

router.get("/planner/weekly-summary/:userId", async (req, res): Promise<void> => {
  const params = GetWeeklySummaryParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const userId = getParam(params.data.userId);

  const tasks = await db.select().from(tasksTable).where(eq(tasksTable.userId, userId));
  const habits = await db.select().from(habitsTable).where(eq(habitsTable.userId, userId));
  const quitItems = await db.select().from(quitItemsTable).where(eq(quitItemsTable.userId, userId));
  const logs = await db.select().from(behaviorLogsTable).where(eq(behaviorLogsTable.userId, userId));

  const completed = tasks.filter(t => t.status === "completed").length;
  const total = tasks.length;
  const habitsHit = habits.filter(h => h.completedToday).length;
  const quitSuccess = quitItems.filter(q => q.successToday === true).length;
  const recentLog = logs[logs.length - 1];
  const moodAverage = logs.length > 0
    ? logs.reduce((sum, l) => sum + l.moodScore, 0) / logs.length
    : null;

  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - weekStart.getDay());

  res.json(GetWeeklySummaryResponse.parse({
    userId,
    weekStart: weekStart.toISOString().split("T")[0],
    tasksCompleted: completed,
    tasksTotal: total,
    habitsHitRate: habits.length > 0 ? habitsHit / habits.length : 0,
    quitSuccessRate: quitItems.length > 0 ? quitSuccess / quitItems.length : 0,
    streakDays: recentLog ? 1 : 0,
    moodAverage,
    topWin: completed > 0 ? `Completed ${completed} task${completed === 1 ? "" : "s"} this week` : null,
  }));
});

router.post("/planner/task/:taskId/complete", async (req, res): Promise<void> => {
  const params = CompleteTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const taskId = getParam(params.data.taskId);

  const [task] = await db
    .update(tasksTable)
    .set({ status: "completed", completedAt: new Date().toISOString() })
    .where(eq(tasksTable.id, taskId))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(CompleteTaskResponse.parse({
    id: task.id,
    goalId: task.goalId ?? null,
    userId: task.userId,
    title: task.title,
    description: task.description ?? null,
    status: task.status as "pending" | "completed" | "skipped",
    priority: task.priority,
    dueDate: task.dueDate ?? null,
    completedAt: task.completedAt ?? null,
  }));
});

router.post("/planner/task/:taskId/skip", async (req, res): Promise<void> => {
  const params = SkipTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const taskId = getParam(params.data.taskId);

  const [task] = await db
    .update(tasksTable)
    .set({ status: "skipped" })
    .where(eq(tasksTable.id, taskId))
    .returning();

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  res.json(SkipTaskResponse.parse({
    id: task.id,
    goalId: task.goalId ?? null,
    userId: task.userId,
    title: task.title,
    description: task.description ?? null,
    status: task.status as "pending" | "completed" | "skipped",
    priority: task.priority,
    dueDate: task.dueDate ?? null,
    completedAt: task.completedAt ?? null,
  }));
});

router.post("/planner/task/:taskId/breakdown", async (req, res): Promise<void> => {
  const params = BreakdownTaskParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const taskId = getParam(params.data.taskId);

  const task = await db.select().from(tasksTable).where(eq(tasksTable.id, taskId)).then(r => r[0]);

  if (!task) {
    res.status(404).json({ error: "Task not found" });
    return;
  }

  const steps = [
    { id: randomUUID(), label: "Take a deep breath and read the task once", estimatedMinutes: 2 },
    { id: randomUUID(), label: `Write down the first tiny action for: ${task.title}`, estimatedMinutes: 5 },
    { id: randomUUID(), label: "Do just that first action — nothing else", estimatedMinutes: 10 },
    { id: randomUUID(), label: "Take a short break and celebrate that step", estimatedMinutes: 3 },
    { id: randomUUID(), label: "Decide if you want to continue or that's enough for now", estimatedMinutes: 2 },
  ];

  res.json(BreakdownTaskResponse.parse({
    taskId: task.id,
    taskTitle: task.title,
    steps,
    totalEstimatedMinutes: steps.reduce((sum, s) => sum + s.estimatedMinutes, 0),
  }));
});

router.post("/planner/habit/:habitId/log", async (req, res): Promise<void> => {
  const params = LogHabitParams.safeParse(req.params);
  const body = LogHabitBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const habitId = getParam(params.data.habitId);

  const habit = await db.select().from(habitsTable).where(eq(habitsTable.id, habitId)).then(r => r[0]);
  if (!habit) {
    res.status(404).json({ error: "Habit not found" });
    return;
  }

  const today = todayStr();
  const wasCompletedToday = habit.lastCompletedDate === today;
  const newStreak = body.data.completed
    ? (wasCompletedToday ? habit.streak : habit.streak + 1)
    : 0;

  await db.update(habitsTable).set({
    completedToday: body.data.completed,
    streak: newStreak,
    lastCompletedDate: body.data.completed ? today : habit.lastCompletedDate,
  }).where(eq(habitsTable.id, habitId));

  const [log] = await db.insert(habitLogsTable).values({
    id: randomUUID(),
    habitId,
    completed: body.data.completed,
    note: body.data.note ?? null,
  }).returning();

  res.json(LogHabitResponse.parse({
    id: log.id,
    habitId: log.habitId,
    completed: log.completed,
    loggedAt: log.loggedAt.toISOString(),
    streak: newStreak,
  }));
});

router.post("/planner/quit/:quitItemId/log", async (req, res): Promise<void> => {
  const params = LogQuitItemParams.safeParse(req.params);
  const body = LogQuitItemBody.safeParse(req.body);
  if (!params.success || !body.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }
  const quitItemId = getParam(params.data.quitItemId);

  const quitItem = await db.select().from(quitItemsTable).where(eq(quitItemsTable.id, quitItemId)).then(r => r[0]);
  if (!quitItem) {
    res.status(404).json({ error: "Quit item not found" });
    return;
  }

  const today = todayStr();
  const newStreak = body.data.success ? quitItem.streak + 1 : 0;

  await db.update(quitItemsTable).set({
    successToday: body.data.success,
    streak: newStreak,
    lastLoggedDate: today,
  }).where(eq(quitItemsTable.id, quitItemId));

  const [log] = await db.insert(quitLogsTable).values({
    id: randomUUID(),
    quitItemId,
    success: body.data.success,
    note: body.data.note ?? null,
  }).returning();

  res.json(LogQuitItemResponse.parse({
    id: log.id,
    quitItemId: log.quitItemId,
    success: log.success,
    loggedAt: log.loggedAt.toISOString(),
    streak: newStreak,
  }));
});

export default router;
