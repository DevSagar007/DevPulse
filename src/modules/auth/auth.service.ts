import bcrypt from "bcrypt";
import { StatusCodes } from "http-status-codes";
import AppError from "../../utils/AppError";
import { pool } from "../../db";
import { generateToken } from "../../utils/jwt";
import type {
  ILoginPayload,
  ILoginResponse,
  ISignupPayload,
  IUser,
  IUserRecord,
} from "./auth.interface";

const SALT_ROUNDS = 10;
const PG_UNIQUE_VIOLATION = "23505";

const isUniqueViolation = (error: unknown): boolean =>
  typeof error === "object" && error !== null &&
  "code" in error && error.code === PG_UNIQUE_VIOLATION;

const signUpIntoDB = async (payload: ISignupPayload): Promise<IUser> => {
  const { name, email, password, role } = payload;
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  try {
    const result = await pool.query<IUser>(
      `INSERT INTO users (name, email, password, role)
       VALUES ($1, $2, $3, $4)
       RETURNING id, name, email, role, created_at, updated_at`,
      [name, email, hashedPassword, role]
    );
    const user = result.rows[0];
    if (!user) throw new Error("Insert returned no row");
    return user;
  } catch (error: unknown) {
    // The spec answers a duplicate resource with 400 Bad Request.
    if (isUniqueViolation(error)) {
      throw new AppError(StatusCodes.BAD_REQUEST, "Email is already registered", {
        email: "An account with this email already exists",
      });
    }
    throw error;
  }
};

const loginUserIntoDB = async (payload: ILoginPayload): Promise<ILoginResponse> => {
  const { email, password } = payload;

  const result = await pool.query<IUserRecord>(
    `SELECT id, name, email, password, role, created_at, updated_at
     FROM users
     WHERE email = $1`,
    [email]
  );
  const user = result.rows[0];

  // Same answer for an unknown email and a wrong password, so the response
  // does not reveal which emails have accounts.
  const isPasswordValid = user ? await bcrypt.compare(password, user.password) : false;
  if (!user || !isPasswordValid) {
    throw new AppError(StatusCodes.UNAUTHORIZED, "Invalid email or password");
  }

  const token = generateToken({ id: user.id, name: user.name, role: user.role });
  const { password: _password, ...safeUser } = user;

  return { token, user: safeUser };
};

export const AuthService = { signUpIntoDB, loginUserIntoDB };
