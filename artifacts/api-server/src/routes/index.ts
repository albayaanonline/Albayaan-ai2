import { Router, type IRouter } from "express";
import healthRouter from "./health";
import plansRouter from "./plans";
import studentsRouter from "./students";
import paymentsRouter from "./payments";
import invoicesRouter from "./invoices";
import adminRouter from "./admin";

const router: IRouter = Router();

router.use(healthRouter);
router.use(plansRouter);
router.use(studentsRouter);
router.use(paymentsRouter);
router.use(invoicesRouter);
router.use(adminRouter);

export default router;
