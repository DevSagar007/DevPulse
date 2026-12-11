import type { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import config from "../config";
import type { IJwtPayload } from "../utils/jwt";

const isJwtPayload = (value: string | jwt.JwtPayload): value is jwt.JwtPayload & IJwtPayload => {
  if (typeof value === "string") return false;
  return (
    Number.isInteger(value.id) &&
    typeof value.name === "string" &&
    (value.role === "contributor" || value.role === "maintainer")
  );
};

export const requireAuth: RequestHandler = (req, res, next) => {
  const authorization = req.headers.authorization;
  const header = Array.isArray(authorization) ? authorization[0] : authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7).trim() : header?.trim();

  if (!token) {
    res.status(401).json({ success: false, message: "Authentication token is required" });
    return;
  }

  try {
    const decoded = jwt.verify(token, config.jwt_secret);
    if (!isJwtPayload(decoded)) {
      res.status(401).json({ success: false, message: "Invalid authentication token" });
      return;
    }

    req.user = { id: decoded.id, name: decoded.name, role: decoded.role };
    next();
  } catch {
    res.status(401).json({ success: false, message: "Invalid or expired authentication token" });
  }
};
