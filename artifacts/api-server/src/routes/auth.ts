import { Router, type IRouter } from "express";
import { eq } from "drizzle-orm";
import { db, usersTable } from "@workspace/db";
import { MockLoginBody, MockLoginResponse } from "@workspace/api-zod";
import { randomUUID } from "crypto";

const router: IRouter = Router();

router.post("/auth/mock-login", async (req, res): Promise<void> => {
  const parsed = MockLoginBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { email, name } = parsed.data;

  let user = await db.select().from(usersTable).where(eq(usersTable.email, email)).then(r => r[0]);

  let isNew = false;
  if (!user) {
    isNew = true;
    const [created] = await db.insert(usersTable).values({
      id: randomUUID(),
      email,
      name: name ?? email.split("@")[0],
      hasCompletedOnboarding: false,
    }).returning();
    user = created;
  }

  res.json(MockLoginResponse.parse({
    userId: user.id,
    email: user.email,
    name: user.name,
    isNew,
    hasCompletedOnboarding: user.hasCompletedOnboarding,
  }));
});

export default router;
