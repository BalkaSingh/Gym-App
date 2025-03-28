/* eslint-disable @typescript-eslint/no-explicit-any */
import express, { NextFunction, Response } from "express";
import { AuthRequest, protect } from "./auth.router";
import Workout from "../models/workout";
import { AppError } from "../middleware/error.middleware";
import WorkoutLog from "../models/workoutLog";
import moment from "moment";

const router = express.Router();

/**
 * @swagger
 * /api/progress/average/{months}:
 *   get:
 *     summary: Get average workout statistics for the last X months
 *     description: Retrieves the average number of reps, sets, and weight lifted per workout for each of the last X months. The value of X is determined by the `months` parameter in the URL.
 *     tags:
 *       - Progress
 *     parameters:
 *       - name: months
 *         in: path
 *         description: The number of months to go back and calculate the averages for
 *         required: true
 *         schema:
 *           type: integer
 *           example: 6
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved average workout data for the given months
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   month:
 *                     type: string
 *                     description: The month for which the averages are calculated (e.g., "Jan")
 *                   averageReps:
 *                     type: number
 *                     description: The average number of reps per workout for the month
 *                   averageSets:
 *                     type: number
 *                     description: The average number of sets per workout for the month
 *                   averageWeight:
 *                     type: number
 *                     description: The average weight lifted per workout for the month
 *       401:
 *         description: Unauthorized access (if the user is not authenticated or token is missing/invalid)
 *       400:
 *         description: Invalid `months` parameter (e.g., not an integer or negative value)
 *       500:
 *         description: Internal server error (if an error occurs during the process)
 *     description: |
 *       This route fetches the average workout statistics for a given number of months.
 *       The result includes the average reps, sets, and weight lifted per workout for each month in the range specified by the `months` parameter.
 *     operationId: getAverageWorkoutData
 */
router.get("/average/:months", protect, async (req: AuthRequest, res: Response, next: NextFunction) => {

  try {
  const userId = req.user?._id;
  const monthsToGoBack = parseInt(req.params.months);


  // https://momentjs.com/docs/#/manipulating/subtract/
  // https://momentjs.com/docs/#/manipulating/start-of/
  const furthestMonth = moment().subtract(monthsToGoBack, 'months').startOf('day').toDate();
  const workoutLogs = await WorkoutLog.find({
    user: userId,
    completedOn: {
      $gte: furthestMonth
    }
  })
  .populate("workout");

  const avgPerMonth = [];

  // im gonna get average number of reps per workout per week for last months sent in the query para
  for (let i = 0; i < monthsToGoBack; i++) {
    // https://momentjs.com/docs/#/manipulating/start-of/
    // https://momentjs.com/docs/#/manipulating/end-of/
    
    const monthStart = moment().subtract(i, 'months').startOf('month').toDate();
    const monthEnd = moment().subtract(i, 'months').endOf('month').toDate();
    const logsForThisMonth: any = workoutLogs.filter((log) => {
      return log.completedOn >= monthStart && log.completedOn <= monthEnd;
    });

    let totalNumWorkouts = 0;
    let numReps = 0;
    let numSets = 0;
    let numWeight = 0;

    // for a week, count number of reps, sets, weight and number of workouts
    logsForThisMonth.forEach((log: any) => {
      log.workout.exercises.forEach((exercise: any) => {
        numReps += exercise.reps;
        numSets += exercise.sets;
        numWeight += exercise.weight;
      });
      totalNumWorkouts++;
    });

    // find avg for that week
    let avgRepsForThatMonth = 0;
    let avgSetsForThatMonth = 0;
    let avgWeightForThatMonth = 0;
    if (totalNumWorkouts != 0) {
      avgRepsForThatMonth = numReps / totalNumWorkouts;
      avgSetsForThatMonth = numSets / totalNumWorkouts;
      avgWeightForThatMonth = numWeight / totalNumWorkouts;
    }

    // https://momentjs.com/docs/#/displaying/format/
    avgPerMonth.push({
      // MMM corresponds to the month as a string, so it will formated as eg: Jan
      month: moment(monthStart).format('MMM'),
      averageReps: avgRepsForThatMonth,
      averageSets: avgSetsForThatMonth,
      averageWeight: avgWeightForThatMonth
    })
  }

  // idk why, but the result was not in order, i have to reverse it
  avgPerMonth.reverse();

  res.status(200).json(avgPerMonth);
} catch (error){
  next(error);
}

});

/**
 * @swagger
 * /api/progress/totals:
 *   get:
 *     summary: Get total workout statistics for a user
 *     description: Retrieves the total number of workouts, sets, reps, and weight lifted for the logged-in user.
 *     tags:
 *       - Progress
 *     security:
 *       - BearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved total workout data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 workouts:
 *                   type: integer
 *                   description: The total number of workouts completed by the user
 *                 sets:
 *                   type: integer
 *                   description: The total number of sets completed by the user
 *                 reps:
 *                   type: integer
 *                   description: The total number of reps completed by the user
 *                 weight:
 *                   type: integer
 *                   description: The total weight lifted by the user in pounds
 *       401:
 *         description: Unauthorized access (if the user is not authenticated or token is missing/invalid)
 *       500:
 *         description: Internal server error (if an error occurs during the process)
 *     description: |
 *       This route fetches the total statistics of the user's workouts, including the total number of workouts,
 *       sets, reps, and weight lifted. The results are aggregated from the user's workout logs.
 *     operationId: getWorkoutTotals
 */
router.get("/totals", protect, async (req: AuthRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user?._id
    const workoutLogs: any = await WorkoutLog.find({user: userId}).populate({
      path: "workout",
      populate: {
        path: "exercises.exercise",
        model: "Exercise"
      }
    });

    const totalNumWorkouts = workoutLogs.length;
    let totalNumReps = 0;
    let totalNumSets = 0;
    let totalWeightLifted = 0;

    workoutLogs.forEach((log: any) => {
      log.workout.exercises.forEach((exercise: any) => {
        totalNumReps += exercise.reps;
        totalNumSets += exercise.sets;
        totalWeightLifted += exercise.weight;
      });
    });

    res.status(200).json({
      workouts: totalNumWorkouts,
      sets: totalNumSets,
      reps: totalNumReps,
      weight: totalWeightLifted
    });
  } catch (error) {
    next(error);
  }
});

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

/**
 * @swagger
 * /api/progress/:
 *   get:
 *     summary: Retrieve workout logs for the authenticated user
 *     description: Fetches workout logs associated with the authenticated user, sorted by completion date in descending order.
 *     security:
 *       - BearerAuth: []
 *     tags:
 *       - Workout Logs
 *     responses:
 *       200:
 *         description: A list of workout logs
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                     description: Unique identifier for the workout log
 *                   user:
 *                     type: string
 *                     description: ID of the user associated with the log
 *                   completedOn:
 *                     type: string
 *                     format: date-time
 *                     description: The date when the workout was completed
 *                   workout:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: Unique identifier for the workout
 *                       user:
 *                         type: string
 *                         description: ID of the user who created the workout
 *       401:
 *         description: Unauthorized, invalid or missing authentication token
 *       500:
 *         description: Internal server error
 */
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

/**
 * @swagger
 * /api/progress/between:
 *   post:
 *     summary: Retrieve workout logs within a date range for the authenticated user
 *     description: Fetches workout logs for the authenticated user within the specified date range, sorted by completion date in descending order.
 *     security:
 *       - BearerAuth: []
 *     tags:
 *       - Workout Logs
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               begin:
 *                 type: string
 *                 format: date
 *                 description: Start date of the range (optional, defaults to today if not provided)
 *               end:
 *                 type: string
 *                 format: date
 *                 description: End date of the range (optional, defaults to today if not provided)
 *     responses:
 *       200:
 *         description: A list of workout logs within the date range
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 type: object
 *                 properties:
 *                   _id:
 *                     type: string
 *                     description: Unique identifier for the workout log
 *                   user:
 *                     type: string
 *                     description: ID of the user associated with the log
 *                   completedOn:
 *                     type: string
 *                     format: date-time
 *                     description: The date when the workout was completed
 *                   workout:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: Unique identifier for the workout
 *                       user:
 *                         type: string
 *                         description: ID of the user who created the workout
 *       400:
 *         description: Bad request, invalid date format
 *       401:
 *         description: Unauthorized, invalid or missing authentication token
 *       500:
 *         description: Internal server error
 */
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

/**
 * @swagger
 * /api/progress/update/{id}:
 *   put:
 *     summary: Update the completion date of a workout log
 *     description: Updates the completion date of a specific workout log for the authenticated user.
 *     security:
 *       - BearerAuth: []
 *     tags:
 *       - Workout Logs
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the workout log to be updated
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               newDate:
 *                 type: string
 *                 format: date
 *                 description: The new completion date for the workout log
 *     responses:
 *       200:
 *         description: Successfully updated the workout log
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "successfully updated log"
 *       400:
 *         description: Bad request, invalid date format or missing parameters
 *       401:
 *         description: Unauthorized, invalid or missing authentication token
 *       404:
 *         description: Workout log not found
 *       500:
 *         description: Internal server error
 */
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

/**
 * @swagger
 * /api/progress/{id}:
 *   get:
 *     summary: Retrieve a specific workout log
 *     description: Fetches a workout log by its unique identifier for the authenticated user.
 *     security:
 *       - BearerAuth: []
 *     tags:
 *       - Workout Logs
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the workout log to retrieve
 *     responses:
 *       200:
 *         description: Successfully retrieved the workout log
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                   description: Unique identifier for the workout log
 *                 user:
 *                   type: string
 *                   description: ID of the user associated with the log
 *                 completedOn:
 *                   type: string
 *                   format: date-time
 *                   description: The date when the workout was completed
 *                 workout:
 *                   type: object
 *                   properties:
 *                     _id:
 *                       type: string
 *                       description: Unique identifier for the workout
 *                     user:
 *                       type: string
 *                       description: ID of the user who created the workout
 *       400:
 *         description: Bad request, invalid log ID format
 *       401:
 *         description: Unauthorized, invalid or missing authentication token
 *       404:
 *         description: Workout log not found
 *       500:
 *         description: Internal server error
 */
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

/**
 * @swagger
 * /api/progress/delete/{id}:
 *   delete:
 *     summary: Delete a specific workout log
 *     description: Deletes a workout log by its unique identifier for the authenticated user.
 *     security:
 *       - BearerAuth: []
 *     tags:
 *       - Workout Logs
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The unique identifier of the workout log to delete
 *     responses:
 *       200:
 *         description: Successfully deleted the workout log
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "successfully deleted the log"
 *       400:
 *         description: Bad request, invalid log ID format
 *       401:
 *         description: Unauthorized, invalid or missing authentication token
 *       404:
 *         description: Workout log not found
 *       500:
 *         description: Internal server error
 */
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