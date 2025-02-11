/* eslint-disable @typescript-eslint/no-unused-vars */
import { NextFunction, Request, Response } from "express";

export interface AppError {
  message: string
  status: number
}

export const errorHandler = (error: AppError, req: Request, res: Response, next: NextFunction) => {
  // always return status 500 "internal server error" since we don't want to leak any information
  console.error(error);
  res.status(500).json({ message: "internal server error" });
  return;
}