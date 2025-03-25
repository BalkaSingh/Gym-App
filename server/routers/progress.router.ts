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

  // sorry about this
  const completedOn = req.body.completedOn ? new Date(new Date(req.body.completedOn).toDateString()) : new Date(new Date().toDateString());

  try {
    if (!req.user) throw new AppError("User not defined", 401);
    
    const workout = await Workout.findById(workoutId);
    if (!workout) throw new AppError("Workout ID was not found", 404);
    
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

router.get("/", protect, async (req: AuthRequest, res: Response, next: NextFunction) => {
  const userId = req.user?._id;
  try {
    // https://mongoosejs.com/docs/tutorials/dates.html
    const logs = await WorkoutLog.
      find({ user: userId }).
      sort({ completedOn: -1 }).
      populate({
        path: "workout",
        populate: {
          path: "user"
        }
      });
    res.status(200).json(logs);
  } catch (error) {
    next(error);
  }
});

router.post("/between", protect, async (req: AuthRequest, res: Response, next: NextFunction) => {
  const userId = req.user?._id;
  const begin = req.body.begin ? new Date(new Date(req.body.begin).toDateString()) : new Date(new Date().toDateString());
  const end = req.body.end ? new Date(new Date(req.body.end).toDateString()) : new Date(new Date().toDateString());
  try {
    // https://mongoosejs.com/docs/tutorials/dates.html
    const logs = await WorkoutLog.
      find({ 
        user: userId,
        completedOn: begin && end ? {
          $gte: begin,
          $lte: end
        } : {}
      }).
      sort({ completedOn: -1 }).
      populate({
        path: "workout",
        populate: {
          path: "user"
        }
      });
    res.status(200).json(logs);
  } catch (error) {
    next(error);
  }
});

router.put("/update/:id", protect, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const newDate = new Date(new Date(req.body.newDate).toDateString());
    const logId = req.params.id;
    await WorkoutLog.findByIdAndUpdate(logId, {
      completedOn: newDate
    });
    res.status(200).json({ message: "successfully updated log "});
  } catch (error) {
    next(error);
  }
});

router.get("/:id", protect, async (req: AuthRequest, res: Response, next: NextFunction) => {
  const logId = req.params.id;
  try {
    const log = await WorkoutLog.findById(logId).populate({
      path: "workout",
      populate: {
        path: "user"
      }
    });
    if (!log) throw new AppError("Log not found", 404);
    res.status(200).json(log);
  } catch (error) {
    next(error);
  }
});

router.delete("/delete/:id", protect, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const logId = req.params.id;
    await WorkoutLog.findByIdAndDelete(logId);  
    res.status(200).json({ message: "succesfully deleted the log"});
  } catch (error) {
    next(error);
  }
});

export default router;