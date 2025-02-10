import { Router } from "express";
import { AppError } from "../middleware/error.middleware";
import User from "../models/user";
import jwt from "jsonwebtoken";
import "dotenv/config";
import bcrypt from "bcrypt";

const router = Router();

router.post('/register', async (req, res) => {
    const { username, password } = req.body;

    // Check for existing user
    const existingUser = await User.findOne({ username });
    if (existingUser) {
      res.status(400).json({ message: 'User already exists' });
      return;
    } 

    const user = await User.create({ username, password });
    const token = jwt.sign({ userId: user._id.toString() }, String(process.env.JWT_SECRET));


    res.cookie('token', token, { httpOnly: true });

    res.status(201).json({
      status: 'success',
      token,
      data: {
        user: {
          id: user._id,
          email: user.username
        }
      }
    });
});

router.post('/login', async (req, res) => {
  const { username, password } = req.body;

  const user = await User.findOne({ username }).select('+password');

  // validate user
  if (!user || !(await bcrypt.compare(password, user.password))) {
    res.status(401).send('Invalid username or password');
    return;
  }

  const token = jwt.sign({ userId: user._id.toString() }, String(process.env.JWT_SECRET));

  res.cookie('token', token, {httpOnly: true,});

  res.status(201).json({
    status: 'success',
    token,
    data: {
      user: {
        id: user._id,
        email: user.username
      }
    }
  });
});

router.get("/error", (req, res, next) => {
  const error: AppError = {
    message: "this is an error",
    status: 400
  };
  next(error)
})

export default router;