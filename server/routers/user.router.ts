import express, { Request, Response, NextFunction } from "express";
import User from "../models/user";
import Workout from "../models/workout";
import { AppError } from "../middleware/error.middleware";
import { protect, AuthRequest } from "./auth.router";

const router = express.Router();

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

import multer from 'multer';
import { containerClient, blobPublicUrl } from "../index";

const storage = multer.memoryStorage();
const upload = multer({ storage });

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

import bcrypt from "bcrypt";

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

// Add or remove a favorite workout for the user
// Made it protected so you need to be logged in to be able to like or unlike
router.post("/favorite", protect, async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?._id;
        const { workoutId } = req.body;
        if (!workoutId) throw new AppError("Workout ID is required", 400);

        const user = await User.findById(userId);
        if (!user) throw new AppError("User not found", 404);

        const workout = await Workout.findById(workoutId);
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
        res.json({ status: "success", message: isFavorited ? "Workout unfavorited" : "Workout favorited" });
    } catch (e) {
        next(e);
    }
});

// GET all favorite workouts for a user
router.get("/favorites", protect, async (req: AuthRequest, res: Response, next: NextFunction) => {
    try {
        const userId = req.user?._id;

        const user = await User.findById(userId)
            .populate({
                path: "favoriteWorkouts",
                populate: {
                    path: "user", // This ensures each workout includes full user details
                }
            });

        if (!user) {
            throw new AppError("User not found", 404);
        }

        // Log the user object inside each workout
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        user.favoriteWorkouts.forEach((workout: any) => { 
            console.log(workout.user);
        });

        res.status(200).json({ status: "success", data: user.favoriteWorkouts });
    } catch (e) {
        next(e);
    }
});


export default router;
