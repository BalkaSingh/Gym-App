import express, { Request, Response, NextFunction } from "express";
import multer from 'multer';
import { containerClient, blobPublicUrl } from "../index";
import bcrypt from "bcrypt";
import User from "../models/user";
import Workout from "../models/workout";
import { AppError } from "../middleware/error.middleware";
import { protect, AuthRequest } from "./auth.router";

const storage = multer.memoryStorage();
const upload = multer({ storage });
const router = express.Router();

/**
 * @swagger
 * /api/user:
 *   get:
 *     summary: Retrieve a user by their username
 *     description: Fetch a user from the database by their username. If no username is provided or the username is invalid, an error is thrown.
 *     tags:
 *       - Users
 *     parameters:
 *       - name: username
 *         in: query
 *         description: The username of the user to retrieve.
 *         required: true
 *         schema:
 *           type: string
 *           example: "john_doe"
 *     responses:
 *       200:
 *         description: User retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "success"
 *                 data:
 *                   $ref: '#/components/schemas/User'
 *       400:
 *         description: Username is required or invalid.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Username is required"
 *       404:
 *         description: User not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User not found"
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
        const { username } = req.query;

        if (!username || typeof username !== "string") {
            throw new AppError("Username is required", 400);
        }

        const user = await User.findOne({ username });

        if (!user) {
            throw new AppError("User not found", 404);
        }

        res.json({ status: "success", data: user });
    } catch (e) {
        next(e);
    }
});

// every route after this point requires authentication
router.use(protect);

/**
 * @swagger
 * /api/user/upload:
 *   put:
 *     summary: Upload a file and update the user profile with the image URL
 *     description: Uploads a file (e.g., profile picture) to cloud storage and updates the user's profile with the image URL. Requires the username in the request body and the file in the form data.
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 description: The username of the user updating their profile.
 *                 example: "john_doe"
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: The file to upload (e.g., profile picture).
 *     responses:
 *       200:
 *         description: File uploaded and user profile updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "success"
 *                 imageUrl:
 *                   type: string
 *                   description: The URL of the uploaded image.
 *                   example: "https://example.com/images/1234567890-profile.jpg"
 *                 username:
 *                   type: string
 *                   example: "john_doe"
 *                 userId:
 *                   type: string
 *                   description: The unique ID of the updated user.
 *                   example: "60d0fe4f5311236168a109ca"
 *       400:
 *         description: No file uploaded or username is missing.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "No file uploaded"
 *       404:
 *         description: User not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User not found"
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
router.put("/upload", upload.single("file"), async (req: Request, res: Response, next: NextFunction) => {
    try {
        if (!req.file) {
            throw new AppError("No file uploaded", 400);
        }

        const file = req.file;
        const { username } = req.body;

        if (!username) {
            throw new AppError("Username is required", 400);
        }

        const blobName = `${Date.now()}-${file.originalname}`;

        // Upload to cloud storage (Azure Blob Storage)
        const blobClient = containerClient.getBlockBlobClient(blobName);
        const options = { blobHTTPHeaders: { blobContentType: file.mimetype } };
        await blobClient.uploadData(file.buffer, options);
        
        // Get the public URL
        const imageUrl = blobPublicUrl + blobName;

        // Update user profile with image URL
        const user = await User.findOneAndUpdate({ username }, { imageUrl }, { new: true });

        if (!user) {
            throw new AppError("User not found", 404);
        }

        res.json({ status: "success", imageUrl, username, userId: user._id });
    } catch (e) {
        next(e);
    }
});

/**
 * @swagger
 * /api/user/password:
 *   put:
 *     summary: Update the user's password
 *     description: Allows a user to update their password by providing their username, old password, and new password. The old password is verified before updating the password.
 *     tags:
 *       - Users
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *                 description: The username of the user updating their password.
 *                 example: "john_doe"
 *               oldPassword:
 *                 type: string
 *                 description: The user's current password.
 *                 example: "oldpassword123"
 *               newPassword:
 *                 type: string
 *                 description: The new password the user wants to set.
 *                 example: "newpassword123"
 *     responses:
 *       200:
 *         description: Password updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "success"
 *                 message:
 *                   type: string
 *                   example: "Password updated successfully"
 *       400:
 *         description: Missing fields or incorrect old password.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "All fields are required"
 *       404:
 *         description: User not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User not found"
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
router.put("/password", async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { username, oldPassword, newPassword } = req.body;
    
        if (!username || !oldPassword || !newPassword) {
            throw new AppError("All fields are required", 400);
        }
    
        // make sure that the password is included in the query
        const user = await User.findOne({ username }).select('+password');
    
        if (!user) {
            throw new AppError("User not found", 404);
        }
    
        // Verify old password
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            throw new AppError("Incorrect old password", 400);
        }
    
        // Password will be hashed automatically before saving in the pre-save of the User model
        user.password = newPassword;
    
        await user.save();
        res.json({ status: "success", message: "Password updated successfully" });
    } catch (e) {
        next(e);
    }
});

/**
 * @swagger
 * /api/user/favorite:
 *   post:
 *     summary: Toggle the favorite status of a workout for the user
 *     description: Allows a user to favorite or unfavorite a workout. If the workout is already favorited, it will be unfavorited, and the favorite count will be decremented. If the workout is not favorited, it will be added to the user's favorite list, and the favorite count will be incremented.
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               workoutId:
 *                 type: string
 *                 description: The ID of the workout to be favorited or unfavorited.
 *                 example: "60d2b2f7e67bce12f99fc8c1"
 *     responses:
 *       200:
 *         description: Workout successfully favorited or unfavorited.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "success"
 *                 message:
 *                   type: string
 *                   example: "Workout favorited"
 *                 workout:
 *                   $ref: '#/components/schemas/Workout'
 *       400:
 *         description: Missing workout ID in the request.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Workout ID is required"
 *       404:
 *         description: User or workout not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User not found"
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
router.post("/favorite",  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?._id;
        const { workoutId } = req.body;
        if (!workoutId) throw new AppError("Workout ID is required", 400);

        const user = await User.findById(userId);
        // Because of protect middleware it will throw a 401 & "User not found or does not exist" anyways 
        // This is a throw just in case
        if (!user) throw new AppError("User not found or does not exist", 401);
        const workout = await Workout.findById(workoutId).populate("user");
        if (!workout) throw new AppError("Workout not found", 404);
        const isFavorited = user.favoriteWorkouts.includes(workoutId);
        if (isFavorited) {
            user.favoriteWorkouts = user.favoriteWorkouts.filter(id => id.toString() !== workoutId);
            workout.favoritesCount = Math.max(0, Number(workout.favoritesCount) - 1); // Prevent negative values
        } else {
            user.favoriteWorkouts.push(workoutId);
            workout.favoritesCount = Number(workout.favoritesCount || 0) + 1;
        }
        await User.findOneAndUpdate({_id: user._id}, { favoriteWorkouts: user.favoriteWorkouts });
        await Workout.findOneAndUpdate({_id: workout._id}, {favoritesCount: workout.favoritesCount});
        res.json({ status: "success", message: isFavorited ? "Workout unfavorited" : "Workout favorited",  workout });
    } catch (e) {
        next(e);
    }
});

/**
 * @swagger
 * /api/user/favorites:
 *   get:
 *     summary: Retrieve a list of the user's favorite workouts
 *     description: Fetch the list of workouts that the user has favorited, along with the full user details for each workout. Requires the user to be authenticated.
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: A list of the user's favorite workouts with associated user details.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "success"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Workout'
 *       404:
 *         description: User not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "User not found"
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
router.get("/favorites",  async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?._id;

        const user = await User.findById(userId)
            .populate({
                path: "favoriteWorkouts",
                populate: {
                    // This ensures each workout includes full user details 
                    // for some reason we debugged this as a team and the normal way was having issues identifying which user
                    path: "user", 
                }
            });

        if (!user) {
            // Because of protect middleware it will throw a 401 & "User not found or does not exist" anyways 
            // This is a throw just in case
            throw new AppError("User not found or does not exist", 401);
        }

        res.status(200).json({ status: "success", data: user.favoriteWorkouts });
    } catch (e) {
        next(e);
    }
});


export default router;
