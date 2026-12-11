import express, { type Request, type Response } from "express";
import cors from "cors";
import { StatusCodes } from "http-status-codes";
import authRouter from "./modules/auth/auth.router";
import issueRouter from "./modules/issues/issues.router";
import { globalErrorHandler, notFound } from "./middleware/errorHandler";
import sendResponse from "./utils/sendResponse";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get("/", (_req: Request, res: Response) => {
    sendResponse(res, { statusCode: StatusCodes.OK, message: "DevPulse API is running!" });
});

// Routes
app.use("/api/auth", authRouter);
app.use("/api/issues", issueRouter);

// 404 and error handlers (keep these last)
app.use(notFound);
app.use(globalErrorHandler);

export default app;
