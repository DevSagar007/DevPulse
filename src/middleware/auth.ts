import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { StatusCodes } from "http-status-codes";
import config from "../config";
import AppError from "../utils/AppError";
import { isOneOf } from "../utils/validation";
import type { IJwtPayload } from "../utils/jwt";
import { USER_ROLES, type TUserRole } from "../modules/auth/auth.interface";

const isJwtPayload = (value: string | jwt.JwtPayload): value is jwt.JwtPayload & IJwtPayload => {
  if (typeof value === "string") return false;
  return Number.isInteger(value.id) && typeof value.name === "string" && isOneOf(value.role, USER_ROLES);
};

// Check the JWT and put the user on req.user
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

// Allow only these roles (use after requireAuth)
export const requireRole = (...roles: TUserRole[]): RequestHandler => (req, _res, next) => {
  if (!req.user) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Authentication token is required");
  }
  if (!roles.includes(req.user.role)) {
    throw new AppError(StatusCodes.FORBIDDEN, "You do not have permission to perform this action", {
      role: `Requires role: ${roles.join(" or ")}`,
    });
  }
  next();
};
