import jwt, { type SignOptions } from "jsonwebtoken";
import config from "../config";
import type { TUserRole } from "../modules/auth/auth.interface";

export interface IJwtPayload {
  id: number;
  name: string;
  role: TUserRole;
}

export const generateToken = (payload: IJwtPayload): string => {
  const options: SignOptions = {
    expiresIn: config.jwt_expires_in as NonNullable<SignOptions["expiresIn"]>,
  };

  return jwt.sign(payload, config.jwt_secret, options);
};
