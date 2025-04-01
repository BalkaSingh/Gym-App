import { GenerativeModel, GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";
import { protect, AuthRequest } from "./auth.router";
import express, { Response, NextFunction } from "express";

dotenv.config();

const router = express.Router();

// Using gemini api instead of open ai because of their unlimited free credits 
// but restriction of 15 requests per minutes
// Source: https://ai.google.dev/gemini-api/docs#node.js 
// Got recommendation from reddit post: https://www.reddit.com/r/learnpython/comments/1ayq4ae/free_ai_apis_like_gpt4_gemini_gpt3_hugging_face/

const apiKey = process.env.GEMINI_API_KEY;
let model: GenerativeModel;

if (!apiKey) {
  console.warn("Warning: GEMINI_API_KEY is not set. AI features may not work.");
} else {
  const genAI = new GoogleGenerativeAI(apiKey);
  model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });
}

router.use(protect);

/**
 * @swagger
 * /api/ai/ai-suggestions:
 *   post:
 *     summary: Generate an AI-based workout plan suggestion
 *     description: >
 *       Uses Google Gemini AI to generate a workout plan based on user-provided fitness goals, difficulty level, duration, body part focus, equipment availability, experience level, and workout type.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               goal:
 *                 type: string
 *                 example: "Lose weight"
 *               difficulty:
 *                 type: string
 *                 example: "Beginner"
 *               duration:
 *                 type: string
 *                 example: "30 minutes"
 *               bodyPart:
 *                 type: string
 *                 example: "Legs"
 *               equipment:
 *                 type: string
 *                 example: "Dumbbells"
 *               level:
 *                 type: string
 *                 example: "Intermediate"
 *               type:
 *                 type: string
 *                 example: "Strength training"
 *     responses:
 *       200:
 *         description: Successfully generated workout suggestion
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 suggestion:
 *                   type: string
 *                   example: "- Warm-up (5 minutes)\n- Squats: 3 sets of 12 reps\n- Lunges: 3 sets of 10 reps each side\n- Cool down and stretching"
 *       500:
 *         description: internal server error
 */
router.post("/ai-suggestions", async (req : AuthRequest, res : Response, next : NextFunction) => {
  try {
    // check if user has any requests left, 2 per day
    if (!req.user || req.user.aiRequestsLeft <= 0) {
      // 429 status code means too many requests fun fact
      res.status(429).json({
        message: "Daily AI request limit reached. Please try again tomorrow.",
        aiRequestsLeft: 0
      });
      return
    }
    const { goal, difficulty, duration, bodyPart, equipment, level, type } = req.body;

    const prompt = `
      You are a personal trainer AI. Suggest a workout plan for someone with the following details:
      - Fitness goal: ${goal}
      - Difficulty: ${difficulty}
      - Workout duration: ${duration}
      - Body part focus: ${bodyPart}
      - Equipment available: ${equipment}
      - Experience level: ${level}
      - Workout type: ${type}

      Please respond with a clear, beginner-friendly workout plan in bullet points.
    `;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const suggestion = response.text().trim();

    req.user.aiRequestsLeft -= 1;
    await req.user.save();

    res.json({ 
      suggestion,
      aiRequestsLeft: req.user.aiRequestsLeft
    });
  } catch (error) {
    next(error)
  }
});

export default router;
