/* eslint-disable @typescript-eslint/no-explicit-any */

import express, { Response, NextFunction, Request } from "express";
import Workout from "../models/workout";
import {AppError} from "../middleware/error.middleware";
import { protect, AuthRequest } from "./auth.router";
import User from "../models/user";
import mongoose from "mongoose";

const router = express.Router();

/**
 * @swagger
 * /api/workouts/favourites:
 *   get:
 *     summary: Retrieve the most favorited workouts
 *     description: Fetch a list of the top most favorited workouts, with an optional limit for pagination. The workouts will be sorted in descending order based on the `favoritesCount` field.
 *     tags:
 *       - Workouts
 *     parameters:
 *       - name: limit
 *         in: query
 *         description: The maximum number of workouts to retrieve. Defaults to 10 if not specified.
 *         required: false
 *         schema:
 *           type: integer
 *           example: 10
 *     responses:
 *       200:
 *         description: A list of the most favorited workouts.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Workout'
 *       400:
 *         description: Invalid query parameters (e.g., invalid limit).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Invalid limit parameter"
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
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

/**
 * @swagger
 * /api/workouts/search:
 *   get:
 *     summary: Search for workouts with optional filters
 *     description: Search for workouts based on the exercise's body part, type, or name. Supports pagination with page and limit query parameters.
 *     tags:
 *       - Workouts
 *     parameters:
 *       - name: bodyPart
 *         in: query
 *         description: Filter workouts by body part of the exercises.
 *         required: false
 *         schema:
 *           type: string
 *       - name: type
 *         in: query
 *         description: Filter workouts by type of the exercises.
 *         required: false
 *         schema:
 *           type: string
 *       - name: name
 *         in: query
 *         description: Filter workouts by name.
 *         required: false
 *         schema:
 *           type: string
 *       - name: page
 *         in: query
 *         description: The page number for pagination.
 *         required: false
 *         schema:
 *           type: integer
 *           example: 1
 *       - name: limit
 *         in: query
 *         description: The number of items per page for pagination.
 *         required: false
 *         schema:
 *           type: integer
 *           example: 10
 *     responses:
 *       200:
 *         description: A list of workouts matching the filter criteria.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Workout'
 *       400:
 *         description: Invalid query parameters.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Invalid query parameters"
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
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


/**
 * @swagger
 * /api/workouts/user/{id}:
 *   get:
 *     summary: Get public workouts of a user
 *     description: Retrieves the public workouts of a user based on the user ID, including their profile picture and username.
 *     tags:
 *       - Workouts
 *     parameters:
 *       - name: id
 *         in: path
 *         description: The ID of the user whose public workouts are being retrieved.
 *         required: true
 *         schema:
 *           type: string
 *           example: 60d4c1d5b8f9f3c3d0d62f4f
 *     responses:
 *       200:
 *         description: A list of the user's public workouts along with their profile picture and username.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 workouts:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Workout'
 *                 pfp:
 *                   type: string
 *                   description: URL of the user's profile picture.
 *                 username:
 *                   type: string
 *                   description: Username of the user.
 *       400:
 *         description: Invalid user ID format.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "ID is not valid"
 *       404:
 *         description: User not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "user ID not found"
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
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

/**
 * @swagger
 * /api/workouts/public/random:
 *   get:
 *     summary: Get a random public workout
 *     description: Fetches a random public workout from the database. Returns the workout details, including user information (excluding password and version) and exercises.
 *     tags:
 *       - Workouts
 *     responses:
 *       200:
 *         description: A random public workout.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Workout'
 *       404:
 *         description: No public workouts found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "No public workouts found"
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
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

/**
 * @swagger
 * /api/workouts/workout/{id}:
 *   get:
 *     summary: Get a workout by ID with optional authentication
 *     description: Retrieves a specific workout by its ID. Public workouts are accessible by anyone, while private workouts require authentication and can only be accessed by their owner. Returns the workout details, including user information and exercises.
 *     tags:
 *       - Workouts
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the workout to retrieve.
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A specific workout's details.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Workout'
 *       401:
 *         description: The workout is private and the user is not authenticated or not the owner.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Workout is private"
 *       404:
 *         description: The workout with the given ID does not exist.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Workout not found"
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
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

/**
 * @swagger
 * /api/workouts/random:
 *   get:
 *     summary: Get a random workout of the logged-in user
 *     description: Fetches a random workout from the logged-in user's workout collection. Returns the workout details, including user information (excluding password and version) and exercises.
 *     tags:
 *       - Workouts
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: A random workout of the logged-in user.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Workout'
 *       404:
 *         description: No workouts found for the user.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "No workouts found for the user"
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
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

/**
 * @swagger
 * /api/workouts/workout/{id}:
 *   get:
 *     summary: Get a workout by ID
 *     description: Retrieves a specific workout by its ID. Returns the workout details, including user information (excluding password and version) and exercises. Only the owner or authorized user can access private workouts.
 *     tags:
 *       - Workouts
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the workout to retrieve.
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: A specific workout's details.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Workout'
 *       401:
 *         description: User is not authorized to view the workout (private workout or not the owner).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Workout does not belong to user, and is marked as private"
 *       404:
 *         description: The workout with the given ID does not exist.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Workout not found"
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
router.get("/workout/:id", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId  = req.user?._id;
    const { id } = req.params;
    const workout = await Workout.findById(id).populate("user", "-password -__v").populate("exercises.exercise");
    if (!workout) {
      throw new AppError("Workout not found", 404);
    }
    if (!(userId as any).equals((workout.user as any)._id) && !workout.isPublic) {
      throw new AppError("Workout does not belong to user, and is marked as private", 401);
    }
    res.status(200).json(workout);
  } catch (error) {
    next(error);
  }
});

/**
 * @swagger
 * /api/workouts:
 *   get:
 *     summary: Get all workouts for the logged-in user
 *     description: Retrieves all workouts created by the currently authenticated user. The response includes workout details such as user information (excluding password and version) and exercises.
 *     tags:
 *       - Workouts
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: List of workouts created by the user.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Workout'
 *       401:
 *         description: User is not authorized (no authentication token provided or invalid token).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Unauthorized"
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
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

/**
 * @swagger
 * /api/workouts:
 *   post:
 *     summary: Create a new workout
 *     description: Creates a new workout with the provided details, including the workout name, description, exercises, and visibility. The workout is associated with the currently authenticated user. Duplicate workout names are not allowed for the same user.
 *     tags:
 *       - Workouts
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - exercises
 *             properties:
 *               name:
 *                 type: string
 *                 description: The name of the workout. Must be unique for the user.
 *               description:
 *                 type: string
 *                 description: A description of the workout (optional).
 *               exercises:
 *                 type: array
 *                 items:
 *                   type: object
 *                   description: Each exercise in the workout.
 *               isPublic:
 *                 type: boolean
 *                 description: Whether the workout is public or private.
 *     responses:
 *       201:
 *         description: Workout created successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Workout'
 *       400:
 *         description: Bad request. Missing name, exercises, or duplicate workout name.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Name and exercises are required or You already have a workout called [name]"
 *       401:
 *         description: User is not authorized (no authentication token provided or invalid token).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Unauthorized"
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
router.post("/", async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const { name, description, exercises, isPublic } = req.body;
    const userId = req.user?._id;

    if (!name || !Array.isArray(exercises)) {
      throw new AppError("Name and exercises are required",400)  
    }

    const possibleWorkout = await Workout.findOne({ 
      name: {
        $regex: name,
        $options: "i"
      }, 
      user: userId 
    });
    if (possibleWorkout) {
      throw new AppError(`You already have a workout called ${name}` , 400);
    }

    const newWorkout = new Workout({ name, description, exercises, user: userId, isPublic: isPublic });
    await newWorkout.save();

    res.status(201).json(newWorkout);
  } catch (e) {
    next(e)
  }
});

/**
 * @swagger
 * /api/workouts/{id}:
 *   put:
 *     summary: Update an existing workout
 *     description: Updates the details of an existing workout with the provided information. The workout is identified by its ID, and the fields such as name, description, exercises, and visibility (public/private) can be updated.
 *     tags:
 *       - Workouts
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the workout to be updated.
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 description: The name of the workout.
 *               description:
 *                 type: string
 *                 description: A description of the workout (optional).
 *               exercises:
 *                 type: array
 *                 items:
 *                   type: object
 *                   description: Each exercise in the workout.
 *               isPublic:
 *                 type: boolean
 *                 description: Whether the workout is public or private.
 *     responses:
 *       200:
 *         description: Workout updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Workout'
 *       400:
 *         description: Bad request. Invalid or missing fields.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Invalid input"
 *       404:
 *         description: Workout not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Workout not found"
 *       401:
 *         description: Unauthorized. User must be authenticated.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Unauthorized"
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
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

/**
 * @swagger
 * /api/workouts/{id}/exercise:
 *   put:
 *     summary: Add an exercise to an existing workout
 *     description: Adds a new exercise to the specified workout. The workout is identified by its ID, and the user must be the owner of the workout.
 *     tags:
 *       - Workouts
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the workout to which the exercise will be added.
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               exercise:
 *                 type: object
 *                 description: The exercise object to add to the workout.
 *                 example: { "exercise": { "type": "cardio", "bodyPart": "legs", "duration": 30, "sets": 3, "reps": 10 } }
 *     responses:
 *       200:
 *         description: Workout updated with the new exercise successfully.
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Workout'
 *       400:
 *         description: Bad request. Exercise is required.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Exercise is required"
 *       404:
 *         description: Workout not found or workout does not belong to the user.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Workout not found"
 *       401:
 *         description: Unauthorized. User must be authenticated and the owner of the workout.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Unauthorized"
 *       500:
 *         description: Internal server error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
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

/**
 * @swagger
 * /api/workouts/delete/{id}:
 *   delete:
 *     summary: Delete a workout from the database
 *     description: Deletes the specified workout from the database. The workout is identified by its ID, and the user must be the owner of the workout.
 *     tags:
 *       - Workouts
 *     security:
 *       - BearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the workout to delete.
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Workout deleted successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Workout {id} deleted successfully."
 *       400:
 *         description: Bad request. Invalid workout ID.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "ID is not valid"
 *       404:
 *         description: Workout not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Workout not found"
 *       401:
 *         description: Unauthorized. User must be the owner of the workout.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Unauthorized"
 *       500:
 *         description: Internal server error. Could not delete workout.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Could not delete workout."
 */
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
