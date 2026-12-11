import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import AppError from "../../utils/AppError";
import sendResponse from "../../utils/sendResponse";
import { parseId } from "../../utils/validation";
import type { IJwtPayload } from "../../utils/jwt";
import { IssueService } from "./issues.service";
import { validateCreateIssue, validateIssueQuery, validateUpdateIssue } from "./issues.validation";

// Logged-in user (set by requireAuth)
const currentUser = (req: Request): IJwtPayload => {
  if (!req.user) throw new AppError(StatusCodes.UNAUTHORIZED, "Authentication token is required");
  return req.user;
};

const createIssue = async (req: Request, res: Response): Promise<void> => {
  const payload = validateCreateIssue(req.body);
  // reporter_id comes from the token
  const issue = await IssueService.createIssueIntoDB(payload, currentUser(req).id);

  sendResponse(res, { statusCode: StatusCodes.CREATED, message: "Issue created successfully", data: issue });
};

const getAllIssues = async (req: Request, res: Response): Promise<void> => {
  const query = validateIssueQuery(req.query);
  const issues = await IssueService.getAllIssuesFromDB(query);

  // "retrived" spelling is from the spec
  sendResponse(res, { statusCode: StatusCodes.OK, message: "Issues retrived successfully", data: issues });
};

const getSingleIssue = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  const issue = await IssueService.getSingleIssueFromDB(parseId(req.params.id));

  sendResponse(res, { statusCode: StatusCodes.OK, message: "Issue retrived successfully", data: issue });
};

const updateIssue = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  const id = parseId(req.params.id);
  const payload = validateUpdateIssue(req.body);
  const issue = await IssueService.updateIssueIntoDB(id, payload, currentUser(req));

  sendResponse(res, { statusCode: StatusCodes.OK, message: "Issue updated successfully", data: issue });
};

const deleteIssue = async (req: Request<{ id: string }>, res: Response): Promise<void> => {
  await IssueService.deleteIssueFromDB(parseId(req.params.id));

  sendResponse(res, { statusCode: StatusCodes.OK, message: "Issue deleted successfully" });
};

export const IssueController = { createIssue, getAllIssues, getSingleIssue, updateIssue, deleteIssue };
