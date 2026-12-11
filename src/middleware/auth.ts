import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import config from "../config";
import AppError from "../utils/AppError";
import type { IJwtPayload } from "../utils/jwt";

const isJwtPayload = (value: string | jwt.JwtPayload): value is jwt.JwtPayload & IJwtPayload => {
  if (typeof value === "string") return false;
  return (
    Number.isInteger(value.id) &&
    typeof value.name === "string" &&
    (value.role === "contributor" || value.role === "maintainer")
  );
};

// Reads the token from "Authorization: <token>" (a "Bearer " prefix is also
// accepted), verifies it and puts { id, name, role } on req.user.
export const requireAuth: RequestHandler = (req, _res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : header?.trim();

  if (!token) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Authentication token is required");
  }

  let decoded: string | jwt.JwtPayload;
  try {
    decoded = jwt.verify(token, config.jwt_secret);
  } catch {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Invalid or expired authentication token");
  }

  if (!isJwtPayload(decoded)) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Invalid authentication token");
  }

  req.user = { id: decoded.id, name: decoded.name, role: decoded.role };
  next();
};
