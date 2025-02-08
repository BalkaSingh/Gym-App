import express, { Router } from "express";
import { AppError } from "../middleware/error.middleware";

const router: Router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({ message: "hello world" });
});

router.get("/error", (req, res, next) => {
  const error: AppError = {
    message: "this is an error",
    status: 400
  };
  next(error)
})

export default router;