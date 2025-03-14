/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextFunction, Request, Response } from "express";

/**
 * An app defined error that has a status
 * @extends {Error}
 */
export class AppError extends Error {
  public status: number

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

/**
 * Middleware for error handling, uses AppError to send errors back to client,
 * or any other error as 500
 */
export const errorHandler = (error: AppError, req: Request, res: Response, next: NextFunction) => {
  if (error instanceof AppError === false) {
    console.error(error);
    res.status(500).json({ message: "internal server error" });
    return;
  }
  res.status(error.status).json({ message: error.message });
}