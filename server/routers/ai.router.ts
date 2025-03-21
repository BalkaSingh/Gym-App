import express from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

// Using gemini api instead of open ai because of their unlimited free credits 
// but restriction of 15 requests per minutes
// Source: https://ai.google.dev/gemini-api/docs#node.js 
// Got recommendation from reddit post: https://www.reddit.com/r/learnpython/comments/1ayq4ae/free_ai_apis_like_gpt4_gemini_gpt3_hugging_face/

const apiKey = process.env.GEMINI_API_KEY;
// Added if statement because null possiblity lint 
if (!apiKey) {
  throw new Error("GEMINI_API_KEY is not set in environment variables.");
}
const genAI = new GoogleGenerativeAI(apiKey);
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

router.post("/ai-suggestions", async (req, res, next) => {
  const {
    goal,
    difficulty,
    duration,
    bodyPart,
    equipment,
    level,
    type,
  } = req.body;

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

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    const suggestion = response.text().trim();
    res.json({ suggestion });
  } catch (error) {
    next(error)
  }
});

export default router;
