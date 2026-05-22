import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, goalsTable, tasksTable } from "@workspace/db";
import { GetGoalsParams, GetGoalsResponse } from "@workspace/api-zod";

const router: IRouter = Router();

function getParam(val: string | string[]): string {
  return Array.isArray(val) ? val[0] : val;
}

router.get("/goals/:userId", async (req, res): Promise<void> => {
  const params = GetGoalsParams.safeParse(req.params);
  if (!params.success) {
    res.status(400).json({ error: params.error.message });
    return;
  }
  const userId = getParam(params.data.userId);

  const goals = await db.select().from(goalsTable).where(eq(goalsTable.userId, userId));
  const tasks = await db.select().from(tasksTable).where(eq(tasksTable.userId, userId));

  const result = goals.map(goal => ({
    id: goal.id,
    userId: goal.userId,
    title: goal.title,
    why: goal.why ?? null,
    deadline: goal.deadline ?? null,
    progress: goal.progress,
    tasks: tasks
      .filter(t => t.goalId === goal.id)
      .map(t => ({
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
  }));

  res.json(GetGoalsResponse.parse(result));
});

export default router;
