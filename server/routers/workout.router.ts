import express, { Response, NextFunction } from "express";
import Workout from "../models/workout";
import Exercise from "../models/exercise";
import {AppError} from "../middleware/error.middleware";
import { protect, AuthRequest } from "./auth.router";

const router = express.Router();

router.use(protect);

// GET workouts with optional filtering by name or exercises
router.get("/", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, exercise } = req.query;
    const userId = req.user?._id;

    const filter: Record<string, unknown> = {user: userId};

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
router.post("/", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, exercises } = req.body;
    const userId = req.user?._id;

    if (!name || !Array.isArray(exercises)) {
      throw new AppError("Name and exercises are required",400)  
    }

    const newWorkout = new Workout({ name, exercises, user: userId  });
    await newWorkout.save();

    res.status(200).json(newWorkout );
  } catch (e) {
    next(e)
  }
});

// Update an existing workout
router.put("/:id", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, exercises } = req.body;
    const { id } = req.params;
    const userId = req.user?._id;

    const updatedWorkout = await Workout.findByIdAndUpdate(id, { name, exercises, user: userId  }, { new: true });

    if (!updatedWorkout) {
      throw new AppError("Workout not found",404)
    }

    res.status(200).json( updatedWorkout );
  } catch (e) {
    next(e);
  }
});

// Update workout with adding an exercise
router.put("/:id/exercise", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { exercise } = req.body;
    const { id } = req.params;
    const userId = req.user?._id; 

    if (!exercise) {
      throw new AppError("Exercise is required", 400);
    }

    const updatedWorkout = await Workout.findByIdAndUpdate(
      { _id: id, user: userId },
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
