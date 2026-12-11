import type { IJwtPayload } from "../utils/jwt";

declare global {
  namespace Express {
    interface Request {
      user?: IJwtPayload;
    }
  }
}

export {};
