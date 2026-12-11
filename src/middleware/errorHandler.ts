import type { ErrorRequestHandler, RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import AppError from "../utils/AppError";

// Route not found
export const notFound: RequestHandler = (req, res) => {
  res.status(StatusCodes.NOT_FOUND).json({
    success: false,
    message: "Route not found",
    errors: `${req.method} ${req.originalUrl} does not exist`,
  });
};

// Catches every error and sends { success: false, message, errors }
export const globalErrorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors ?? err.message,
    });
    return;
  }

  // Broken JSON in the request body
  if (err instanceof SyntaxError && "body" in err) {
    res.status(StatusCodes.BAD_REQUEST).json({
      success: false,
      message: "Request body is not valid JSON",
      errors: err.message,
    });
    return;
  }

  console.error(err);
  res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
    success: false,
    message: "Something went wrong",
    errors: "Internal server error",
  });
};
