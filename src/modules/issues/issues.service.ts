import { StatusCodes } from "http-status-codes";
import { pool } from "../../db";
import AppError from "../../utils/AppError";
import { buildSet, buildWhere } from "../../utils/sql";
import type { IJwtPayload } from "../../utils/jwt";
import type {
  ICreateIssuePayload,
  IIssue,
  IIssueQuery,
  IIssueWithReporter,
  IReporter,
  IUpdateIssuePayload,
} from "./issues.interface";

const ISSUE_COLUMNS = "id, title, description, type, status, reporter_id, created_at, updated_at";

// Add reporter info with one extra query (no JOIN)
const attachReporters = async (issues: IIssue[]): Promise<IIssueWithReporter[]> => {
  const reporterIds = [...new Set(issues.map((issue) => issue.reporter_id))];
  const reporters = new Map<number, IReporter>();

  if (reporterIds.length > 0) {
    const result = await pool.query<IReporter>(
      `SELECT id, name, role FROM users WHERE id = ANY($1::bigint[])`,
      [reporterIds]
    );
    for (const reporter of result.rows) reporters.set(reporter.id, reporter);
  }

  // Reporter may be deleted, then show null
  return issues.map(({ reporter_id, ...issue }) => ({
    id: issue.id,
    title: issue.title,
    description: issue.description,
    type: issue.type,
    status: issue.status,
    reporter: reporters.get(reporter_id) ?? null,
    created_at: issue.created_at,
    updated_at: issue.updated_at,
  }));
};

const findIssueById = async (id: number): Promise<IIssue> => {
  const result = await pool.query<IIssue>(`SELECT ${ISSUE_COLUMNS} FROM issues WHERE id = $1`, [id]);
  const issue = result.rows[0];
  if (!issue) throw new AppError(StatusCodes.NOT_FOUND, "Issue not found", { id: `No issue with id ${id}` });
  return issue;
};

const createIssueIntoDB = async (payload: ICreateIssuePayload, reporterId: number): Promise<IIssue> => {
  // No foreign key, so check the user exists
  const reporter = await pool.query(`SELECT id FROM users WHERE id = $1`, [reporterId]);
  if (reporter.rowCount === 0) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "The account in this token no longer exists");
  }

  const result = await pool.query<IIssue>(
    `INSERT INTO issues (title, description, type, reporter_id)
     VALUES ($1, $2, $3, $4)
     RETURNING ${ISSUE_COLUMNS}`,
    [payload.title, payload.description, payload.type, reporterId]
  );
  const issue = result.rows[0];
  if (!issue) throw new Error("Insert returned no row");
  return issue;
};

const getAllIssuesFromDB = async (query: IIssueQuery): Promise<IIssueWithReporter[]> => {
  const where = buildWhere({ type: query.type, status: query.status });
  // Safe: sort is already validated
  const direction = query.sort === "oldest" ? "ASC" : "DESC";

  const result = await pool.query<IIssue>(
    `SELECT ${ISSUE_COLUMNS} FROM issues ${where.text}
     ORDER BY created_at ${direction}, id ${direction}`,
    where.values
  );
  return attachReporters(result.rows);
};

const getSingleIssueFromDB = async (id: number): Promise<IIssueWithReporter> => {
  const issue = await findIssueById(id);
  const [withReporter] = await attachReporters([issue]);
  if (!withReporter) throw new Error("Reporter lookup returned no issue");
  return withReporter;
};

// Maintainer: can edit any issue
// Contributor: only own issue, only while open, no status change
const updateIssueIntoDB = async (
  id: number,
  payload: IUpdateIssuePayload,
  user: IJwtPayload
): Promise<IIssue> => {
  const issue = await findIssueById(id);

  if (user.role !== "maintainer") {
    if (issue.reporter_id !== user.id) {
      throw new AppError(StatusCodes.FORBIDDEN, "You can only update your own issues");
    }
    if (payload.status !== undefined) {
      throw new AppError(StatusCodes.FORBIDDEN, "Only maintainers can change the status of an issue", {
        status: "Requires role: maintainer",
      });
    }
    if (issue.status !== "open") {
      throw new AppError(StatusCodes.CONFLICT, `Issue is ${issue.status} and can no longer be edited`, {
        status: "Contributors can only edit issues that are open",
      });
    }
  }

  const set = buildSet({ ...payload });
  const result = await pool.query<IIssue>(
    `UPDATE issues SET ${set.text} WHERE id = $${set.values.length + 1} RETURNING ${ISSUE_COLUMNS}`,
    [...set.values, id]
  );
  const updated = result.rows[0];
  if (!updated) throw new AppError(StatusCodes.NOT_FOUND, "Issue not found");
  return updated;
};

const deleteIssueFromDB = async (id: number): Promise<void> => {
  const result = await pool.query(`DELETE FROM issues WHERE id = $1`, [id]);
  if (result.rowCount === 0) {
    throw new AppError(StatusCodes.NOT_FOUND, "Issue not found", { id: `No issue with id ${id}` });
  }
};

export const IssueService = {
  createIssueIntoDB,
  getAllIssuesFromDB,
  getSingleIssueFromDB,
  updateIssueIntoDB,
  deleteIssueFromDB,
};
