import { NextFunction, Router } from "express";
import User from "../models/user";
import jwt from "jsonwebtoken";
import "dotenv/config";
import bcrypt from "bcrypt";
import { AppError } from "../middleware/error.middleware";
import { Request, Response } from "express";
import { IUser } from "../models/user";

// this is to add the user to the request object
export interface AuthRequest extends Request {
  // string, string is username and password
  user?: IUser;
}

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
        throw new AppError("User already exists", 400);
      } 

      const user = await User.create({ username, password });
      const token = jwt.sign({ userId: user.id.toString() }, String(process.env.JWT_SECRET));


      res.cookie('token', token, { 
        httpOnly: true,
        sameSite: 'strict',
        // if we get https in production than uncomment this line
        // secure: process.env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60 * 24,
      });

      // this is for authorization
      res.setHeader('Authorization', `Bearer ${token}`);
      console.log("user ", user);
      console.log("body ", req.body);
      console.log("token ", token);
      res.status(201).json({
        status: 'success',
        token,
        data: {
          user: {
            id: user._id,
            username: user.username,
          }
        }
      });
    } catch (error) {
      console.log("error ", error);
      next(error);
    }
});

router.post('/login', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username }).select('+password');
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new AppError("Invalid username or password", 400);
    }

    const token = jwt.sign({ userId: user.id.toString() }, String(process.env.JWT_SECRET));

    res.cookie('token', token, { 
      httpOnly: true,
      sameSite: 'strict',
      // if we get https in production than uncomment this line
      // secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 24,
    });

    res.status(200).json({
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
    console.log("error ", error);
    next(error);
  }
});

router.get('/logout', (req, res) => {
  res.clearCookie('token');
  res.status(200).json({ message: 'Logged out' });
});

export const protect = async (req : AuthRequest, res : Response, next : NextFunction) => {
  try {
    let token : string;

    // for mobile
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      // get everything after 'Bearer '
      token = req.headers.authorization.split(' ')[1];
    } 
    // for web
    else if (req.cookies.token) {
      token = req.cookies.token;
    }
    else {
      res.status(401).send('Unauthorized');
      return;
    }

    // we need the "as" to tell typescript that there is a userId in the decoded jwt
    const decoded = jwt.verify(token, String(process.env.JWT_SECRET)) as { userId: string };

    const user = await User.findById(decoded.userId);

    if (!user) {
      res.status(401).send('User not found or does not exist');
      return;
    }
    console.log("user ", user);
    console.log("body ", req.body);

    req.user = user;
    next();
  } catch (error : unknown) {
    next(error);
  }
};

export default router;