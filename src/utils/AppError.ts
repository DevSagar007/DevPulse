// An error we expect and know how to answer: it carries its HTTP status
// and, optionally, details for the "errors" field of the response.
export default class AppError extends Error {
  constructor(
    public readonly statusCode: number,
    message: string,
    public readonly errors?: unknown,
  ) {
    super(message);
    this.name = "AppError";
  }
}
