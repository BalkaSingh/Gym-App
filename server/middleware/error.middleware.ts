/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextFunction, Request, Response } from "express";

export interface AppError {
  message: string
  status: number
}

export const errorHandler = (error: AppError, req: Request, res: Response, next: NextFunction) => {
  if (error.status == 500) {
    console.error(error);
    res.status(500).json({ message: "internal server error" });
    return;
  }
  res.status(error.status).json({ error: error.message });
}