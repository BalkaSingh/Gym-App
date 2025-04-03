import express, { Request, Response, NextFunction } from "express";
import Exercise from "../models/exercise";
import { AppError } from "../middleware/error.middleware";

const router = express.Router();

/**
 * @swagger
 * /api/exercises:
 *   get:
 *     summary: Retrieve a list of exercises with optional filters
 *     description: Fetch exercises from the database, applying optional filters such as title, type, body part, level, and equipment. Supports pagination with page and limit query parameters.
 *     tags:
 *       - Exercises
 *     parameters:
 *       - name: title
 *         in: query
 *         description: Filter exercises by title.
 *         required: false
 *         schema:
 *           type: string
 *       - name: type
 *         in: query
 *         description: Filter exercises by type.
 *         required: false
 *         schema:
 *           type: string
 *       - name: bodyPart
 *         in: query
 *         description: Filter exercises by body part.
 *         required: false
 *         schema:
 *           type: string
 *       - name: level
 *         in: query
 *         description: Filter exercises by difficulty level.
 *         required: false
 *         schema:
 *           type: string
 *       - name: equipment
 *         in: query
 *         description: Filter exercises by equipment used.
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
 *         description: A list of exercises matching the filter criteria.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Exercise'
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
router.get("/", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const filters: Record<string, object> = {};
        let page = 0;
        let limit = 0;
        let startIndex = 0;

        if (typeof req.query.title === "string") {
            filters.title = { $regex: new RegExp(req.query.title, "i") };
        }
        if (typeof req.query.type === "string") {
            filters.type = { $regex: new RegExp(req.query.type, "i") };
        }
        if (typeof req.query.bodyPart === "string") {
            filters.bodyPart = { $regex: new RegExp(req.query.bodyPart, "i") };
        }
        if (typeof req.query.level === "string") {
            filters.level = { $regex: new RegExp(req.query.level, "i") };
        }
        if (typeof req.query.equipment === "string") {
            filters.equipment = { $regex: new RegExp(req.query.equipment, "i") };
        }

        if (typeof req.query.page === "string" && typeof req.query.limit === "string") {
            page = parseInt(req.query.page);
            limit = parseInt(req.query.limit);
            startIndex = (page - 1) * limit;
        }

        const exercises = await Exercise.find(filters).skip(startIndex).limit(limit);
        res.status(200).json(exercises);
    } catch (error) {
        next(error);
    } 
});

/**
 * @swagger
 * api/exercises/random:
 *   get:
 *     summary: Retrieve a random list of exercises
 *     description: Fetch a random selection of exercises from the database. Returns a fixed number (10) of random exercises.
 *     tags:
 *       - Exercises
 *     responses:
 *       200:
 *         description: A random list of exercises.
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Exercise'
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
router.get("/random", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const exercises = await Exercise.aggregate().sample(10);
        res.status(200).json(exercises);
    } catch (error) {
        next(error);
    } 
});

/**
 * @swagger
 * /api/exercises/{id}:
 *   get:
 *     summary: Retrieve an exercise by ID
 *     description: Fetches a single exercise from the database using its unique ID.
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: The ID of the exercise to retrieve
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Exercise retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 _id:
 *                   type: string
 *                 name:
 *                   type: string
 *                 description:
 *                   type: string
 *                 createdAt:
 *                   type: string
 *                   format: date-time
 *                 updatedAt:
 *                   type: string
 *                   format: date-time
 *       404:
 *         description: Exercise not found
 *       500:
 *         description: Server error
 */
router.get("/:id", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const exercise = await Exercise.findById(req.params.id);
        if (!exercise) {
            throw new AppError("Exercise not found", 404);
        }
        res.status(200).json(exercise);
    } catch (error) {
        next(error);
    }
});

export default router;
