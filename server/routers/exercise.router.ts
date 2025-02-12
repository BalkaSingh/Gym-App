import express, { Request, Response } from "express";
import Exercise from "../models/exercise";

const router = express.Router();

// Get all exercises with optional filters
router.get("/", async (req: Request, res: Response) => {
    try {
        const filters: Record<string, string> = {};

        if (typeof req.query.type === "string") filters.type = req.query.type;
        if (typeof req.query.bodyPart === "string") filters.bodyPart = req.query.bodyPart;
        if (typeof req.query.level === "string") filters.level = req.query.level;

        const exercises = await Exercise.find(filters)
        .select('-__v');
        res.status(200).json(exercises);
    } catch (error) {
        res.status(500).json({ message: "Error retrieving exercises", error });
    }
});

export default router;
