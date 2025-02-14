import express, { Request, Response } from "express";
import User from "../models/user";

const router = express.Router();

router.get("/", async (req: Request, res: Response) => {
  try {
        const { username } = req.query;

        if (!username || typeof username !== "string") {
            res.status(400).json({ status: "error", message: "Username is required" });
            return;
        }

        const user = await User.findOne({ username }).select("-password");

        if (!user) {
            res.status(404).json({ status: "error", message: "User not found" });
            return;
        }

        res.json({ status: "success", data: user });
    } catch (e) {
        console.error("Error fetching user:", e);
        res.status(500).json({ status: "error", message: (e as Error).message });
    }
});

import multer from 'multer';
import { containerClient, blobPublicUrl } from "../index";

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.put("/upload", upload.single("file"), async (req: Request, res: Response) => {
    if (!req.file) {
        res.status(400).json({ status: "error", message: "No file uploaded" });
        return;
    }

    const file = req.file;
    const { username } = req.body;

    if (!username) {
        res.status(400).json({ status: "error", message: "Username is required" });
        return;
    }

    const blobName = `${Date.now()}-${file.originalname}`;

    try {
        // Upload to cloud storage (Azure Blob Storage)
        const blobClient = containerClient.getBlockBlobClient(blobName);
        const options = { blobHTTPHeaders: { blobContentType: file.mimetype } };
        await blobClient.uploadData(file.buffer, options);
        
        // Get the public URL
        const imageUrl = blobPublicUrl + blobName;

        // Update user profile with image URL
        const user = await User.findOneAndUpdate({ username }, { imageUrl }, { new: true });

        if (!user) {
        res.status(404).json({ status: "error", message: "User not found" });
        return;
        }

        res.json({ status: "success", imageUrl, username, userId: user._id });
    } catch (e) {
        console.error(e);
        res.status(500).json({ status: "error", message: (e as Error).message });
    }
});

import bcrypt from "bcrypt";

router.put("/password", async (req: Request, res: Response) => {
    try {
        const { username, oldPassword, newPassword } = req.body;
    
        if (!username || !oldPassword || !newPassword) {
            res.status(400).json({ status: "error", message: "All fields are required" });
            return;
        }
    
        const user = await User.findOne({ username }).select("+password");
    
        if (!user) {
            res.status(404).json({ status: "error", message: "User not found" });
            return;
        }
    
        // Verify old password
        const isMatch = await bcrypt.compare(oldPassword, user.password);
        if (!isMatch) {
            res.status(400).json({ status: "error", message: "Incorrect old password" });
            return;
        }
    
        // Hash new password
        const salt = await bcrypt.genSalt(12);
        user.password = await bcrypt.hash(newPassword, salt);
    
        await user.save();
        res.json({ status: "success", message: "Password updated successfully" });
    } catch (e) {
        console.error("Error updating password:", e);
        res.status(500).json({ status: "error", message: (e as Error).message });
    }
});

export default router;
