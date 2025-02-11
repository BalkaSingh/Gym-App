import express, { Router } from "express";
import { AppError } from "../middleware/error.middleware";
import exerciseRouter from "./exercise.router";

const router: Router = express.Router();

router.use("/exercises", exerciseRouter);

router.get("/", (req, res) => {
    res.status(200).json({ message: "Hello API" });
});

router.get("/error", (req, res, next) => {
    const error: AppError = {
        message: "this is an error",
        status: 400
    };
    next(error);
});

export default router;
