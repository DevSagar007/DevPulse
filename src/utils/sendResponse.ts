import type { Response } from "express";

interface ISendResponse<T> {
  statusCode: number;
  message: string;
  data?: T;
}

// Send { success: true, message, data }
const sendResponse = <T>(res: Response, { statusCode, message, data }: ISendResponse<T>): void => {
  res.status(statusCode).json({
    success: true,
    message,
    ...(data !== undefined && { data }),
  });
};

export default sendResponse;
