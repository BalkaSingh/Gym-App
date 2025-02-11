import { Router } from "express";
import User from "../models/user";
import jwt from "jsonwebtoken";
import "dotenv/config";
import bcrypt from "bcrypt";

const router = Router();

router.get('/', (req, res) => {
    res.status(200).json({ message: 'reached auth' });
});

router.post('/register', async (req, res, next) => {
    try {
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
            username: user.username,
            password: user.password
          }
        }
      });
    } catch (error) {
      next(error);
    }
});

router.post('/login', async (req, res, next) => {
  try {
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
          username: user.username
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// test fetch to register a new user
// fetch('http://localhost:3000/auth/register', {
//   method: 'POST',
//   headers: {
//     'Content-Type': 'application/json',
//   },
//   body: JSON.stringify({
//     username: 'testuser',
//     password: 'password',
//   }),
// })

export default router;