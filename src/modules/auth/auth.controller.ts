import type { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import sendResponse from "../../utils/sendResponse";
import { AuthService } from "./auth.service";
import { validateLogin, validateSignup } from "./auth.validation";

// Errors thrown here reach the global error handler (Express 5 forwards
// rejected promises), so the controllers carry no try/catch.

const signUp = async (req: Request, res: Response): Promise<void> => {
  const payload = validateSignup(req.body);
  const user = await AuthService.signUpIntoDB(payload);

  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    message: "User registered successfully",
    data: user,
  });
};

const login = async (req: Request, res: Response): Promise<void> => {
  const payload = validateLogin(req.body);
  const result = await AuthService.loginUserIntoDB(payload);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    message: "Login successful",
    data: result,
  });
};

export const AuthController = { signUp, login };
