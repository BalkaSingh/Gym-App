import express, { Request, Response, NextFunction } from "express";
import Exercise from "../models/exercise";

const router = express.Router();

// Get all exercises with optional filters
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const filters: Record<string, object> = {};
        let page = 0;
        let limit = 0;
        let startIndex = 0;

        if (typeof req.query.title === "string") {
            filters.title = { $regex: new RegExp(req.query.title, "i") };
        }
        if (typeof req.query.type === "string") {
            filters.type = { $regex: new RegExp(req.query.type, "i") };
        }
        if (typeof req.query.bodyPart === "string") {
            filters.bodyPart = { $regex: new RegExp(req.query.bodyPart, "i") };
        }
        if (typeof req.query.level === "string") {
            filters.level = { $regex: new RegExp(req.query.level, "i") };
        }
        if (typeof req.query.equipment === "string") {
            filters.equipment = { $regex: new RegExp(req.query.equipment, "i") };
        }

        if (typeof req.query.page === "string" && typeof req.query.limit === "string") {
            page = parseInt(req.query.page);
            limit = parseInt(req.query.limit);
            startIndex = (page - 1) * limit;
        }

        const exercises = await Exercise.find(filters).skip(startIndex).limit(limit);
        res.status(200).json(exercises);
    } catch (error) {
        next(error);
    } 
});

// Get 10 random exercises
router.get("/random", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const exercises = await Exercise.aggregate().sample(10);
        res.status(200).json(exercises);
    } catch (error) {
        next(error);
    } 
});

export default router;
