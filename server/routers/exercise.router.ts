import express, { Request, Response, NextFunction } from "express";
import Exercise from "../models/exercise";

const router = express.Router();

/**
 * @swagger
 * /:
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
 *           type: string
 *       - name: limit
 *         in: query
 *         description: The number of items per page for pagination.
 *         required: false
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of exercises matching the filter criteria.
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

/**
 * @swagger
 * components:
 *   schemas:
 *     Exercise:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: The unique identifier for the exercise.
 *         title:
 *           type: string
 *           description: The title of the exercise.
 *         type:
 *           type: string
 *           description: The type of exercise.
 *         bodyPart:
 *           type: string
 *           description: The body part targeted by the exercise.
 *         level:
 *           type: string
 *           description: The difficulty level of the exercise.
 *         equipment:
 *           type: string
 *           description: The equipment used for the exercise.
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
 * /random:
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

export default router;
