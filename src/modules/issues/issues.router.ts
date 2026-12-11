import { Router } from "express";
import { requireAuth, requireRole } from "../../middleware/auth";
import { IssueController } from "./issues.controller";

const router = Router();

router.post("/", requireAuth, IssueController.createIssue);
router.get("/", IssueController.getAllIssues);
router.get("/:id", IssueController.getSingleIssue);
// Permission rules for update are in the service
router.patch("/:id", requireAuth, IssueController.updateIssue);
router.delete("/:id", requireAuth, requireRole("maintainer"), IssueController.deleteIssue);

export default router;
