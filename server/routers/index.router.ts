import express, { Router } from "express";
import { AppError } from "../middleware/error.middleware";

const router: Router = express.Router();

router.get("/", (req, res) => {
  res.status(200).json({ message: "hello world" });
});

router.get("/error", (req, res, next) => {
  try {
    throw new AppError("this is an error", 400);
  } catch (error) {
    next(error);
  }
})

export default router;