import express, { Request, Response, NextFunction } from "express";
import Workout from "../models/workout";
import Exercise from "../models/exercise";
import {AppError} from "../middleware/error.middleware";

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

    const workouts = await Workout.find(filter);
    res.status(200).json(workouts);
  } catch (error) {
    next(error)
  }
});

// Create a new workout
router.post("/", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, exercises } = req.body;

    if (!name || !Array.isArray(exercises)) {
      res.status(400).json({ status: "error", message: "Name and exercises are required" });
      throw new AppError("Name and exercises are required",400)  
    }

    const newWorkout = new Workout({ name, exercises });
    await newWorkout.save();

    res.status(200).json(newWorkout );
  } catch (e) {
    next(e)
  }
});

// Update an existing workout
router.put("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { name, exercises } = req.body;
    const { id } = req.params;

    const updatedWorkout = await Workout.findByIdAndUpdate(id, { name, exercises }, { new: true });

    if (!updatedWorkout) {
      throw new AppError("Workout not found",404)
    }

    res.status(200).json( updatedWorkout );
  } catch (e) {
    next(e);
  }
});

// Update workout with adding an exercise
router.put("/:id/exercise", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { exercise } = req.body;
    const { id } = req.params;

    if (!exercise) {
      throw new AppError("Exercise is required", 400);
    }

    const updatedWorkout = await Workout.findByIdAndUpdate(
      id,
      { $push: { exercises: exercise } },
      { new: true }
    );

    if (!updatedWorkout) {
      throw new AppError("Workout not found",404)
    }

    res.status(200).json(updatedWorkout );
  } catch (e) {
    next(e);
  }
});



export default router;
