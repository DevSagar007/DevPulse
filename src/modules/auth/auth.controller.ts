import type { Request, Response } from "express";
import { loginUserIntoDB, signUpDb, updateUserDb } from "./auth.service";
import AppError from "../../utils/AppError";

const getErrorMessage = (error: unknown): string =>
  error instanceof Error ? error.message : "Unexpected error";

// Sign up user
const signUp = async (req: Request, res: Response) => {
  try {
    const body: unknown = req.body;
    if (typeof body !== "object" || body === null || Array.isArray(body)) {
      throw new AppError(400, "Request body must be an object");
    }
    const values = body as Record<string, unknown>;
    const { name, email, password } = values;
    const role = values.role ?? "contributor";

    if (typeof name !== "string" || !name.trim()) {
      throw new AppError(400, "Name is required");
    }
    if (typeof email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      throw new AppError(400, "A valid email is required");
    }
    if (typeof password !== "string" || password.length === 0) {
      throw new AppError(400, "Password is required");
    }
    if (role !== "contributor" && role !== "maintainer") {
      throw new AppError(400, "Role must be contributor or maintainer");
    }

    const user = await signUpDb({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      password,
      role,
    });
    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: user,
    });
  } catch (error) {
    const statusCode = error instanceof AppError ? error.statusCode : 500;
    res.status(statusCode).json({
      success: false,
      message: getErrorMessage(error),
      errors: statusCode === 400 ? getErrorMessage(error) : undefined,
    });
  }
};

// Update user
const updateUser = async (req: Request, res: Response) => {
  const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;

  if (!id) {
    res.status(400).json({
      success: false,
      message: "User id is required",
    });
    return;
  }

  try {
    const user = await updateUserDb(id, req.body);

    if (!user) {
      res.status(404).json({
        success: false,
        message: "User not found!",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "User updated successfully",
      data: user,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: getErrorMessage(error),
    });
  }
};

// Login user
const loginUser = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400).json({
      success: false,
      message: "Email and password are required",
    });
    return;
  }

  try {
    const result = await loginUserIntoDB({
      email: String(email).trim().toLowerCase(),
      password: String(password),
    });

    if (!result) {
      res.status(401).json({
        success: false,
        message: "Invalid email or password",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error: unknown) {
    res.status(500).json({
      success: false,
      message: getErrorMessage(error),
    });
  }
};


export { signUp, updateUser, loginUser };
