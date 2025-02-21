/* eslint-disable @typescript-eslint/no-explicit-any */

import express, { Response, NextFunction, Request } from "express";
import Workout from "../models/workout";
import {AppError} from "../middleware/error.middleware";
import { protect, AuthRequest } from "./auth.router";
import Exercise from "../models/exercise";

const router = express.Router();

router.get("/search", async (req: Request, res: Response, next: NextFunction) => {
  const bodyPart = req.query.bodyPart;
  const type = req.query.type;
  const name = req.query.name;
  const filters: any = {};
  if (typeof name === "string") {
    filters.name = { $regex: new RegExp(name, "i") };
  }
});

// get all PUBLIC workouts of another user
router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const anotherUserId = req.params.id;
    const filter = {
      user: anotherUserId,
      isPublic: true
    };
    const publicWorkoutsOfUser = await Workout.find(filter);
    res.status(200).json(publicWorkoutsOfUser);
  } catch (error) {
    next(error);
  }
});

// protect is here, anything above is public
router.use(protect);

// get a workout for an authenticated user
// use the token to extract a user ID
router.get("/", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?._id;
    const filter = { user: userId };
    const workouts = await Workout.find(filter);
    res.status(200).json({workouts});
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
