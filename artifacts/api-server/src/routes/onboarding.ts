import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable, psychologyProfilesTable, goalsTable, tasksTable, habitsTable, quitItemsTable } from "@workspace/db";
import {
  SaveProfileBody,
  SaveProfileResponse,
  GeneratePlanBody,
  GeneratePlanResponse,
} from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router: IRouter = Router();

router.post("/onboarding/save-profile", async (req, res): Promise<void> => {
  const parsed = SaveProfileBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const data = parsed.data;

  const existing = await db
    .select()
    .from(psychologyProfilesTable)
    .where(eq(psychologyProfilesTable.userId, data.userId))
    .then(r => r[0]);

  let profile;
  if (existing) {
    const [updated] = await db
      .update(psychologyProfilesTable)
      .set({
        energyPeak: data.energyPeak,
        motivationStyle: data.motivationStyle,
        blockagePattern: data.blockagePattern,
        deadlineRelationship: data.deadlineRelationship,
        routineStance: data.routineStance,
        progressPreference: data.progressPreference,
        rewardStyle: data.rewardStyle,
        selfTalkPattern: data.selfTalkPattern,
        desiredFeeling: data.desiredFeeling,
      })
      .where(eq(psychologyProfilesTable.userId, data.userId))
      .returning();
    profile = updated;
  } else {
    const [created] = await db.insert(psychologyProfilesTable).values({
      id: randomUUID(),
      ...data,
    }).returning();
    profile = created;
  }

  res.json(SaveProfileResponse.parse({
    id: profile.id,
    userId: profile.userId,
    energyPeak: profile.energyPeak,
    motivationStyle: profile.motivationStyle,
    blockagePattern: profile.blockagePattern,
    deadlineRelationship: profile.deadlineRelationship,
    routineStance: profile.routineStance,
    progressPreference: profile.progressPreference,
    rewardStyle: profile.rewardStyle,
    selfTalkPattern: profile.selfTalkPattern,
    desiredFeeling: profile.desiredFeeling,
    createdAt: profile.createdAt.toISOString(),
  }));
});

function getMockPlan(userId: string) {
  const goalId1 = randomUUID();
  const goalId2 = randomUUID();
  const task1Id = randomUUID();
  const task2Id = randomUUID();
  const task3Id = randomUUID();

  return {
    goals: [
      {
        id: goalId1,
        userId,
        title: "Build a consistent morning routine",
        why: "Starting the day intentionally sets the tone for everything",
        deadline: "3 months from now",
        progress: 0,
        tasks: [
          { id: task1Id, goalId: goalId1, userId, title: "Wake up at the same time 5 days in a row", description: null, status: "pending" as const, priority: 1, dueDate: null, completedAt: null },
          { id: task2Id, goalId: goalId1, userId, title: "Prepare tomorrow's outfit tonight", description: null, status: "pending" as const, priority: 2, dueDate: null, completedAt: null },
        ],
      },
      {
        id: goalId2,
        userId,
        title: "Complete one meaningful project",
        why: "Finishing things builds confidence and momentum",
        deadline: "In 90 days",
        progress: 0,
        tasks: [
          { id: task3Id, goalId: goalId2, userId, title: "Define the project scope in one paragraph", description: null, status: "pending" as const, priority: 1, dueDate: null, completedAt: null },
        ],
      },
    ],
    habits: [
      { id: randomUUID(), userId, title: "5-minute morning journal", frequency: "daily", streak: 0, completedToday: false },
      { id: randomUUID(), userId, title: "15-minute walk", frequency: "daily", streak: 0, completedToday: false },
    ],
    quitItems: [
      { id: randomUUID(), userId, title: "Doom-scrolling before bed", reason: "Better sleep = better focus", streak: 0, successToday: null },
    ],
  };
}

router.post("/onboarding/generate-plan", async (req, res): Promise<void> => {
  const parsed = GeneratePlanBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { userId } = parsed.data;

  const mockPlan = getMockPlan(userId);

  await db.delete(goalsTable).where(eq(goalsTable.userId, userId));
  await db.delete(tasksTable).where(eq(tasksTable.userId, userId));
  await db.delete(habitsTable).where(eq(habitsTable.userId, userId));
  await db.delete(quitItemsTable).where(eq(quitItemsTable.userId, userId));

  for (const goal of mockPlan.goals) {
    await db.insert(goalsTable).values({
      id: goal.id,
      userId: goal.userId,
      title: goal.title,
      why: goal.why,
      deadline: goal.deadline,
      progress: goal.progress,
    });
    for (const task of goal.tasks) {
      await db.insert(tasksTable).values({
        id: task.id,
        goalId: task.goalId,
        userId: task.userId,
        title: task.title,
        description: task.description,
        status: task.status,
        priority: task.priority,
        dueDate: task.dueDate,
        completedAt: task.completedAt,
      });
    }
  }

  for (const habit of mockPlan.habits) {
    await db.insert(habitsTable).values(habit);
  }

  for (const qi of mockPlan.quitItems) {
    await db.insert(quitItemsTable).values({
      id: qi.id,
      userId: qi.userId,
      title: qi.title,
      reason: qi.reason,
      streak: qi.streak,
      successToday: qi.successToday,
    });
  }

  await db.update(usersTable).set({ hasCompletedOnboarding: true }).where(eq(usersTable.id, userId));

  res.json(GeneratePlanResponse.parse(mockPlan));
});

export default router;
