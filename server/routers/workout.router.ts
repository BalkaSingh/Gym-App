import express, { Request, Response, NextFunction } from "express";
import Workout from "../models/workout";
import Exercise from "../models/exercise";

const router = express.Router();


// No workouts yet, it is a potential route
// GET workouts with optional filtering by name or exercises
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, exercise } = req.query;

    const filter: Record<string, unknown> = {};

    if (typeof name === "string") {
      filter.name = { $regex: name, $options: "i" };
    }

    // Query parameter exercise, check if exercise title "contains"
    if (typeof exercise === "string") {
      const matchingExercises = await Exercise.find({ title: { $regex: exercise, $options: "i" } });

      if (matchingExercises.length > 0) {
        filter.exercises = { $in: matchingExercises.map(ex => ex._id) };
      }
    }

    const workouts = await Workout.find(filter).populate("exercises");
    res.status(200).json(workouts);
  } catch (error) {
    next(error);
  }
});

export default router;
