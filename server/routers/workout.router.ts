import express, { Request, Response } from "express";
import Workout from "../models/workout";
import Exercise from "../models/exercise";
import { protect } from "./auth.router";

const router = express.Router();


// No workouts yet, it is a potential route
// GET workouts with optional filtering by name or exercises
router.get("/", protect, async (req: Request, res: Response) => {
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

    const workouts = await Workout.find(filter);
    res.status(200).json(workouts);
  } catch (error) {
    res.status(500).json({ message: "Error retrieving workouts", error });
  }
});

export default router;
