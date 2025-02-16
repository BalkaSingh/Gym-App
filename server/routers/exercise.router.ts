import express, { Request, Response, NextFunction } from "express";
import Exercise from "../models/exercise";

const router = express.Router();

// Get all exercises with optional filters
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const filters: Record<string, object> = {};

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

        // Limit the amount of exercises to 10 for now.
        const exercises = await Exercise.find(filters).limit(10);
        res.status(200).json(exercises);
    } catch (error) {
        next(error);
    } 
});

/**
 * TODO: add a search by title route
 */

export default router;
