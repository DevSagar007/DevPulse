import { StatusCodes } from "http-status-codes";
import AppError from "./AppError";

// { field: "error message" }
export type TFieldErrors = Record<string, string>;

// Body must be a JSON object
export const asObject = (body: unknown): Record<string, unknown> => {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Request body must be a JSON object");
  }
  return body as Record<string, unknown>;
};

export const throwIfErrors = (errors: TFieldErrors): void => {
  if (Object.keys(errors).length > 0) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Validation failed", errors);
  }
};

export const isOneOf = <T extends string>(value: unknown, allowed: readonly T[]): value is T =>
  typeof value === "string" && (allowed as readonly string[]).includes(value);

// :id must be a positive number
export const parseId = (raw: string | undefined): number => {
  const id = Number(raw);
  if (!raw || !/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) {
    throw new AppError(StatusCodes.BAD_REQUEST, "Invalid id", { id: "id must be a positive integer" });
  }
  return id;
};
