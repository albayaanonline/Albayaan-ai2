import { Router, type IRouter } from "express";
import healthRouter from "./health";
import teachersRouter from "./teachers";
import coursesRouter from "./courses";
import studentsRouter from "./students";
import sessionsRouter from "./sessions";
import dashboardRouter from "./dashboard";
import plansRouter from "./plans";
import openaiRouter from "./openai";
import aiContentRouter from "./ai-content";

const router: IRouter = Router();

router.use(healthRouter);
router.use(teachersRouter);
router.use(coursesRouter);
router.use(studentsRouter);
router.use(sessionsRouter);
router.use(dashboardRouter);
router.use(plansRouter);
router.use(openaiRouter);
router.use(aiContentRouter);

export default router;
