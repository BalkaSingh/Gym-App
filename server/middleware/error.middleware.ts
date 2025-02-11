/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextFunction, Request, Response } from "express";

export class AppError extends Error {
  public status: number

  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

export const errorHandler = (error: AppError, req: Request, res: Response, next: NextFunction) => {
  if (error instanceof AppError === false) {
    console.error(error);
    res.status(500).json({ message: "internal server error" });
    return;
  }
  res.status(error.status).json({ message: error.message });
}