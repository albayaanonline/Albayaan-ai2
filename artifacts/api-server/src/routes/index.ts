import { Router, type IRouter } from "express";
import healthRouter from "./health";

import plansRouter from "./plans";
import studentsRouter from "./students";
import paymentsRouter from "./payments";
import invoicesRouter from "./invoices";
import adminRouter from "./admin";

import teachersRouter from "./teachers";
import coursesRouter from "./courses";
import studentsRouter from "./students";
import sessionsRouter from "./sessions";
import dashboardRouter from "./dashboard";
import plansRouter from "./plans";
import openaiRouter from "./openai";
import aiContentRouter from "./ai-content";
import elevenLabsRouter from "./elevenlabs";
import heygenRouter from "./heygen";
import didRouter from "./did";
import integrationsHealthRouter from "./integrations-health";


const router: IRouter = Router();

router.use(healthRouter);

router.use(plansRouter);
router.use(studentsRouter);
router.use(paymentsRouter);
router.use(invoicesRouter);
router.use(adminRouter);

router.use(teachersRouter);
router.use(coursesRouter);
router.use(studentsRouter);
router.use(sessionsRouter);
router.use(dashboardRouter);
router.use(plansRouter);
router.use(openaiRouter);
router.use(aiContentRouter);
router.use(elevenLabsRouter);
router.use(heygenRouter);
router.use(didRouter);
router.use(integrationsHealthRouter);

export default router;
