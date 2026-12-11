export class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

export function validate(schema, value) {
  const result = schema.safeParse(value);
  if (!result.success) {
    throw new AppError(
      400,
      "Please check the highlighted fields.",
      result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      })),
    );
  }
  return result.data;
}

export function errorHandler(error, req, res, _next) {
  if (error.code === 11000)
    return res.status(409).json({
      error: { message: "An account with this email already exists." },
    });
  const status = error.status || (error.name === "CastError" ? 400 : 500);
  if (status >= 500) console.error(error);
  res.status(status).json({
    error: {
      message:
        status >= 500
          ? "Something went wrong. Please try again."
          : error.message,
      ...(error.details && { details: error.details }),
    },
  });
}
