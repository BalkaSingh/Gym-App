import express, { NextFunction, Response } from "express";
import { AuthRequest, protect } from "./auth.router";
import Workout from "../models/workout";
import { AppError } from "../middleware/error.middleware";
import WorkoutLog from "../models/workoutLog";

const router = express.Router();

/**
 * @swagger
 * /api/progress/create:
 *   post:
 *     summary: Create a workout log entry
 *     description: Logs a workout as completed for a user, ensuring that the workout is either owned by the user or favorited by them.
 *     tags:
 *       - Workout Logs
 *     security:
 *       - BearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - workoutId
 *             properties:
 *               workoutId:
 *                 type: string
 *                 description: The ID of the workout being logged.
 *               completedOn:
 *                 type: string
 *                 format: date-time
 *                 description: The date the workout was completed (defaults to now if not provided).
 *     responses:
 *       201:
 *         description: Successfully created workout log
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "successfully created workout log"
 *       400:
 *         description: Workout is not in favorites or does not belong to the user
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Workout not in favourites or is not yours, add it to favourites in order to mark it as done for today"
 *       401:
 *         description: Unauthorized, user not defined
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User not defined"
 *       404:
 *         description: Workout ID not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Workout ID was not found"
 */
router.post("/create", protect, async (req: AuthRequest, res: Response, next: NextFunction) => {
  const userId = req.user?._id;
  const workoutId = req.body.workoutId;
  const completedOn = req.body.completedOn;

  try {
    if (!req.user) throw new AppError("User not defined", 401);
    
    const workout = await Workout.findById(workoutId);
    if (!workout) throw new AppError("Workout ID was not found", 404);
    
    // basically, you can't log a workout that is not yours, or that is not favourited by you
    const favs = req.user.favoriteWorkouts;
    const potentiallyInFavourites = favs.find(w => w === workout._id);
    if (!potentiallyInFavourites || workout.user !== userId) {
      throw new AppError("Workout not in favourites or is not yours, add it to favourites in order to mark it as done for today", 400);
    } 

    await WorkoutLog.create({
      user: userId,
      workout: workoutId,
      completedOn: completedOn ? completedOn : Date.now()
    });

    res.status(201).json({ message: "successfully created workout log" });
  } catch (error) {
    next(error);
  }
});

export default router;