import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import onboardingRouter from "./onboarding";
import plannerRouter from "./planner";
import goalsRouter from "./goals";
import checkinRouter from "./checkin";
import coachRouter from "./coach";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(onboardingRouter);
router.use(plannerRouter);
router.use(goalsRouter);
router.use(checkinRouter);
router.use(coachRouter);

export default router;
