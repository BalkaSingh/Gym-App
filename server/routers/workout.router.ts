/* eslint-disable @typescript-eslint/no-explicit-any */

import express, { Response, NextFunction, Request } from "express";
import Workout from "../models/workout";
import {AppError} from "../middleware/error.middleware";
import { protect, AuthRequest } from "./auth.router";
import User from "../models/user";
import mongoose from "mongoose";
import e from "express";

const router = express.Router();

router.get("/favourites", async (req: Request, res: Response, next: NextFunction) => {
  let _limit = 10;
  const limit = req.query.limit;
  if (limit) {
    _limit = parseInt(limit as string);
  }
  try {
    // https://mongoosejs.com/docs/queries.html
    const topMostFavouritedWorkouts = await Workout
      .find({ favoritesCount: { $gt: 0 } })
      .sort({ favoritesCount: -1 })
      .limit(_limit)
      .populate('user');
    res.status(200).json(topMostFavouritedWorkouts);
  } catch (error) {
    next(error);
  }
});

// search for workouts
router.get("/search", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { bodyPart, type, name, page = 1, limit = {} } = req.query;
    const _page = parseInt(page as string);
    const _limit = parseInt(limit as string)
    const workoutFilter: any = { isPublic: true };
    const exerciseFilter: any = {};
    const skip = (_page - 1) * _limit;
    
    if (typeof name === "string") 
      workoutFilter.name = { $regex: new RegExp(name as string, "i") };
    if (typeof bodyPart === "string") 
      exerciseFilter.bodyPart = { $regex: new RegExp(bodyPart as string, "i") };
    if (typeof type === "string")
      exerciseFilter.type = { $regex: new RegExp(type as string, "i") };

    const workouts = await Workout.aggregate([
      // join with exercises collection as 'ex'
      {
        $lookup: {
          from: 'exercises',               
          localField: 'exercises.exercise',
          foreignField: '_id',
          as: 'ex'
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "user",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      // find workouts with matching filters (name + isPublic)
      { $match: workoutFilter },
      // if any exerciseFilters, match joined 'ex' collection to that as well.
      ...(
          Object.keys(exerciseFilter).length !== 0 ? 
          [
            {
              $match: { 'ex': { $elemMatch: exerciseFilter } }
            }
          ]
          : 
          []
        ),
        // skip and limit with pagination
      { $skip: skip },
      { $limit: _limit },
    ]);
    res.status(200).json(workouts);
  } catch (error) {
    next(error);
  }
});


// get all PUBLIC workouts of another user
router.get("/user/:id", async (req: Request, res: Response, next: NextFunction) => {
  try {
    const anotherUserId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(anotherUserId)) {
      throw new AppError("ID is not valid", 400);
    }
    const user = await User.findById(anotherUserId);
    if (!user) {
      throw new AppError("user ID not found", 404);
    }
    const filter = {
      user: anotherUserId,
      isPublic: true
    };
    const publicWorkoutsOfUser = await Workout.find(filter).populate('exercises.exercise').populate('user');
    res.status(200).json({
      workouts: publicWorkoutsOfUser,
      pfp: user.imageUrl,
      username: user.username
    });
  } catch (error) {
    next(error);
  }
});


// GET a random public workout
router.get("/public/random", async (req: Request, res: Response, next: NextFunction) => {
  try {
    // check if there are any public workouts
    const count = await Workout.countDocuments({ isPublic: true });
    
    if (count === 0) {
      throw new AppError("No public workouts found", 404);
    }
    
    // now that we know there are workouts, get a random number using count as the limit
    const random = Math.floor(Math.random() * count);
    
    // skip to the random document
    const randomWorkout = await Workout.findOne({ isPublic: true })
      .skip(random)
      .populate("user", "-password -__v")
      .populate("exercises.exercise");

    res.status(200).json(randomWorkout);
  } catch (error) {
    next(error);
  }
});

// gets a workout by ID
router.get("/workout/:id", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId  = req.user?._id;
    const { id } = req.params;
    const workout = await Workout.findById(id).populate("user", "-password -__v").populate("exercises.exercise");
    if (!workout) {
      throw new AppError("Workout not found", 404);
    }

    // if userId is not defined, workout must be public
    if (userId === undefined) {  
      if (!workout.isPublic) {
        throw new AppError("Workout is private", 401);
      }
    } 
    // else userId is defined, check if the workout belongs to the user
    else {
      if (!(userId as any).equals((workout.user as any)._id) && !workout.isPublic) {
        throw new AppError("Workout does not belong to user, and is marked as private", 401);
      }
    }

    res.status(200).json(workout);
  } catch (error) {
    next(error);
  }
});

// protect is here, anything above is open
router.use(protect);

// GET a random workout for the authenticated user
router.get("/random", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?._id;

    // check if the user has any workouts
    const count = await Workout.countDocuments({ user: userId });
    
    if (count === 0) {
      throw new AppError("No workouts found for the user", 404);
    }
    
    // now that we know there are workouts, get a random number using count as the limit
    const random = Math.floor(Math.random() * count);
    
    // skip to the random document
    const randomWorkout = await Workout.findOne({ user: userId })
      .skip(random)
      .populate("user", "-password -__v")
      .populate("exercises.exercise");

    res.status(200).json(randomWorkout);
  } catch (error) {
    next(error);
  }
});

// gets workouts for an authenticated user
// use the token to extract a user ID
router.get("/", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?._id;
    const filter = { user: userId };
    const workouts = await Workout.find(filter).populate("user", "-password -__v").populate('exercises.exercise');
    res.status(200).json(workouts);
  } catch (error) {
    next(error)
  }
});

// Create a new workout
router.post("/", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, description, exercises, isPublic } = req.body;
    const userId = req.user?._id;

    if (!name || !Array.isArray(exercises)) {
      throw new AppError("Name and exercises are required",400)  
    }

    const newWorkout = new Workout({ name, description, exercises, user: userId, isPublic: isPublic });
    await newWorkout.save();

    res.status(201).json(newWorkout);
  } catch (e) {
    next(e)
  }
});

// Update an existing workout
router.put("/:id", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, description, exercises, isPublic } = req.body;
    const { id } = req.params;

    const updatedWorkout = await Workout.findByIdAndUpdate(id, { name, description, exercises, isPublic  }, { new: true });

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

// DELETE a workout from the database
router.delete("/delete/:id", async (req: AuthRequest, res: Response, next: NextFunction) => {
  const workoutId = req.params.id;
  const userId = req.user?._id;

  try {
    if (!mongoose.Types.ObjectId.isValid(workoutId)) {
      throw new AppError("ID is not valid", 400);
    }

    const workout = await Workout.findOne({ _id: workoutId }).populate("user", "-password -__v");

    if (!workout) {
      throw new AppError("Workout not found", 404);
    }

    if (userId === undefined || !(userId as any).equals((workout?.user as any)._id)) {
      throw new AppError("Unauthorized", 401);
    }

    const deleted = await Workout.deleteOne({ _id: workout.id });

    if (deleted.deletedCount) {
      res.status(200).json({message: `Workout ${workoutId} deleted successfully.`});
    } else {
      res.status(500).json({message: "Could not delete workout."});
    }
  } catch(error) {
    next(error);
  }
});

export default router;
