import { asObject, isOneOf, throwIfErrors, type TFieldErrors } from "../../utils/validation";
import {
  ISSUE_STATUSES,
  ISSUE_TYPES,
  SORT_ORDERS,
  type ICreateIssuePayload,
  type IIssueQuery,
  type IUpdateIssuePayload,
} from "./issues.interface";

const TITLE_MAX = 150;
const DESCRIPTION_MIN = 20;
const UPDATABLE_FIELDS = ["title", "description", "type", "status"];

const checkTitle = (value: unknown, errors: TFieldErrors): void => {
  if (typeof value !== "string" || !value.trim()) {
    errors.title = "Title is required";
  } else if (value.trim().length > TITLE_MAX) {
    errors.title = `Title must be at most ${TITLE_MAX} characters`;
  }
};

const checkDescription = (value: unknown, errors: TFieldErrors): void => {
  if (typeof value !== "string" || value.trim().length < DESCRIPTION_MIN) {
    errors.description = `Description is required and must be at least ${DESCRIPTION_MIN} characters`;
  }
};

const checkType = (value: unknown, errors: TFieldErrors): void => {
  if (!isOneOf(value, ISSUE_TYPES)) {
    errors.type = `Type must be one of: ${ISSUE_TYPES.join(", ")}`;
  }
};

export const validateCreateIssue = (body: unknown): ICreateIssuePayload => {
  const { title, description, type } = asObject(body);
  const errors: TFieldErrors = {};

  checkTitle(title, errors);
  checkDescription(description, errors);
  checkType(type, errors);
  throwIfErrors(errors);

  return {
    title: (title as string).trim(),
    description: (description as string).trim(),
    type: type as ICreateIssuePayload["type"],
  };
};

// All fields optional, but send at least one
export const validateUpdateIssue = (body: unknown): IUpdateIssuePayload => {
  const values = asObject(body);
  const errors: TFieldErrors = {};
  const payload: IUpdateIssuePayload = {};

  for (const key of Object.keys(values)) {
    if (!UPDATABLE_FIELDS.includes(key)) errors[key] = `${key} cannot be updated`;
  }

  if (values.title !== undefined) {
    checkTitle(values.title, errors);
    if (typeof values.title === "string") payload.title = values.title.trim();
  }
  if (values.description !== undefined) {
    checkDescription(values.description, errors);
    if (typeof values.description === "string") payload.description = values.description.trim();
  }
  if (values.type !== undefined) {
    checkType(values.type, errors);
    if (isOneOf(values.type, ISSUE_TYPES)) payload.type = values.type;
  }
  if (values.status !== undefined) {
    if (isOneOf(values.status, ISSUE_STATUSES)) payload.status = values.status;
    else errors.status = `Status must be one of: ${ISSUE_STATUSES.join(", ")}`;
  }

  if (Object.keys(values).length === 0) {
    errors.body = "Send at least one of: title, description, type, status";
  }
  throwIfErrors(errors);
  return payload;
};

// Validate sort, type and status
export const validateIssueQuery = (query: Record<string, unknown>): IIssueQuery => {
  const { sort = "newest", type, status } = query;
  const errors: TFieldErrors = {};

  if (!isOneOf(sort, SORT_ORDERS)) errors.sort = `sort must be one of: ${SORT_ORDERS.join(", ")}`;
  if (type !== undefined && !isOneOf(type, ISSUE_TYPES)) {
    errors.type = `type must be one of: ${ISSUE_TYPES.join(", ")}`;
  }
  if (status !== undefined && !isOneOf(status, ISSUE_STATUSES)) {
    errors.status = `status must be one of: ${ISSUE_STATUSES.join(", ")}`;
  }
  throwIfErrors(errors);

  return {
    sort: sort as IIssueQuery["sort"],
    ...(type !== undefined && { type: type as NonNullable<IIssueQuery["type"]> }),
    ...(status !== undefined && { status: status as NonNullable<IIssueQuery["status"]> }),
  };
};
