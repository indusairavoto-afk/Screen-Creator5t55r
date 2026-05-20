import { Router, type IRouter } from "express";
import healthRouter from "./health";
import projectRouter from "./project";
import uploadRouter from "./upload";
import suggestRouter from "./suggest";

const router: IRouter = Router();

router.use(healthRouter);
router.use(projectRouter);
router.use(uploadRouter);
router.use(suggestRouter);

export default router;
