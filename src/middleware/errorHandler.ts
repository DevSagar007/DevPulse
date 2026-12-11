import type { ErrorRequestHandler, RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import AppError from "../utils/AppError";

// Unknown routes.
export const notFound: RequestHandler = (req, res) => {
  res.status(StatusCodes.NOT_FOUND).json({
    success: false,
    message: "Route not found",
    errors: `${req.method} ${req.originalUrl} does not exist`,
  });
};

// One place that turns every thrown error into { success: false, message, errors }.
// Express 5 forwards rejected promises from async handlers here, so controllers
// can simply throw.
export const globalErrorHandler: ErrorRequestHandler = (err: unknown, _req, res, _next) => {
  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      errors: err.errors ?? err.message,
    });
    return;
  }

  // Malformed JSON body sent by the client.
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
