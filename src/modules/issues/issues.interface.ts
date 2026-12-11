import type { TUserRole } from "../auth/auth.interface";

export const ISSUE_TYPES = ["bug", "feature_request"] as const;
export const ISSUE_STATUSES = ["open", "in_progress", "resolved"] as const;
export const SORT_ORDERS = ["newest", "oldest"] as const;

export type TIssueType = (typeof ISSUE_TYPES)[number];
export type TIssueStatus = (typeof ISSUE_STATUSES)[number];
export type TSortOrder = (typeof SORT_ORDERS)[number];

// Issue row from the database
export interface IIssue {
  id: number;
  title: string;
  description: string;
  type: TIssueType;
  status: TIssueStatus;
  reporter_id: number;
  created_at: Date;
  updated_at: Date;
}

// Reporter info shown in an issue
export interface IReporter {
  id: number;
  name: string;
  role: TUserRole;
}

// Issue with reporter object (for GET)
export interface IIssueWithReporter extends Omit<IIssue, "reporter_id"> {
  reporter: IReporter | null;
}

// Create issue body
export interface ICreateIssuePayload {
  title: string;
  description: string;
  type: TIssueType;
}

// Update issue body (all fields optional)
export interface IUpdateIssuePayload {
  title?: string;
  description?: string;
  type?: TIssueType;
  status?: TIssueStatus;
}

// Query params for the issue list
export interface IIssueQuery {
  sort: TSortOrder;
  type?: TIssueType;
  status?: TIssueStatus;
}
