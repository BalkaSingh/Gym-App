import express from "express";
import OpenAI from "openai";
import dotenv from "dotenv";

dotenv.config();

const router = express.Router();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

router.post("/ai-suggestions", async (req, res) => {
  const { goal, difficulty, duration } = req.body;

  const prompt = `
  You are a personal trainer AI. Suggest a workout for someone with the following details:
  - Fitness goal: ${goal}
  - Difficulty: ${difficulty}
  - Workout duration: ${duration}

  Please respond with a clear, beginner-friendly workout plan in bullet points.
  `;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        { role: "system", content: "You are a fitness coach." },
        { role: "user", content: prompt },
      ],
      max_tokens: 500,
    });

    const suggestion = completion.choices[0].message.content?.trim();
    res.json({ suggestion });
  } catch (error) {
    console.error("Error calling OpenAI:", error);
    res.status(500).json({ error: "Could not get AI suggestion." });
  }
});

export default router;
