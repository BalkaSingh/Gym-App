import { NextFunction, Router } from "express";
import User from "../models/user";
import jwt, { TokenExpiredError } from "jsonwebtoken";
import "dotenv/config";
import bcrypt from "bcrypt";
import { AppError } from "../middleware/error.middleware";
import { Request, Response } from "express";
import { IUser } from "../models/user";
import { transport } from "..";
import VerifCode from "../models/VerifCode";
import path from "path";

// this is to add the user to the request object
export interface AuthRequest extends Request {
  // string, string is username and password
  user?: IUser;
}

const router = Router();

const random4digitCode = (): number => Math.floor(1000 + Math.random() * 9000);

router.get('/', (req, res) => {
    res.status(200).json({ message: 'reached auth' });
});

router.post('/generate-email-verification-code', async (req, res, next) => {
  const { email, username } = req.body;
  try {
    if (!email) {
      throw new AppError("Email is required", 400);
    }
    const usr = await User.findOne({ $or: [{username: username}, {email: email}]});
    if (usr) {
      throw new AppError("Username or email is already taken", 400);
    }
    const code = random4digitCode();
    let vc = await VerifCode.findOne({ email: email });
    if (vc) {
      vc.code = code;
      VerifCode.updateOne(vc);
    } else {
      vc = await VerifCode.create({ 
        code: random4digitCode(), 
        email: email, 
        expiry: new Date().getTime() + 60 * 60 * 1000 // this is 1 hour from now
      });
    }
    await transport.sendMail({
      from: process.env.EMAIL,
      to: email,
      subject: 'Email verification code',
      text: `Your EasyWorkout email 1-hour verification code is ${vc.code}`
    });
    res.status(200).json({ message: "email has been sent" });
  } catch (e) {
    next(e);
  }
});

router.post('/verify-email-verification-code', async (req,res,next) => {
  const {email,code} = req.body;
  try{
    if (!email || !code){
      throw new AppError("Missing email or code", 400);
    }
    const vc = await VerifCode.findOne({ email });
    if (!vc) throw new AppError(`No code available for email ${email}`, 404);
    if (vc.expiry.getTime() < new Date().getTime()) {
      await VerifCode.findByIdAndDelete(vc._id);
      throw new AppError("Verification code is expired", 401);
    }
    if (vc.code !== parseInt(code)) throw new AppError("Verification code is not valid", 400);
    await VerifCode.findByIdAndDelete(vc._id);
    res.status(200).json({ message: "email validation was successful" });
  } catch(e){
    next(e);
  }
});

router.post('/register', async (req, res, next) => {
    try {
      const { username, password, email } = req.body;
      if (!username || !password || !email){
        throw new AppError("Missing username, password and/or email", 400);
      }

      // Check for existing user
      const existingUser = await User.findOne({$or: [{ username: username }, { email: email }] });

      if (existingUser) {
        throw new AppError("User with username or email already exists", 400);
      } 

      const user = await User.create({ username, password, email });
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
      res.status(201).json({
        status: 'success',
        token,
        data: {
          user: {
            id: user._id,
            username: user.username,
            profilePic: user.imageUrl,
            favoriteWorkouts: user.favoriteWorkouts,
          }
        }
      });
    } catch (error) {
      next(error);
    }
});

router.post('/signin', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username }).select('+password').populate('favoriteWorkouts');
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
          username: user.username,
          profilePic: user.imageUrl,
          favoriteWorkouts: user.favoriteWorkouts,
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

router.post('/reset-password-email', async (req, res, next) => {
  const { email } = req.body;
  try {
    if (!email) {
      throw new AppError('Email is required', 400);
    }
    const user = await User.findOne({ email: email });
    if (!user) {
      throw new AppError('Email not found', 404);
    }
    const token = jwt.sign({ userId: user.id }, process.env.JWT_SECRET as string, { expiresIn: "15min" });
    const resetLink = `https://620easyworkout-hxb5c9d9bqbzehbr.canadacentral-01.azurewebsites.net?token=${token}`; // change to azure when in prod
    await transport.sendMail({
      from: process.env.EMAIL,
      to: email,
      subject: 'EasyWorkout password reset request',
      html: `
        <h1>Password reset request</h1>
        <p>The following link is good for 15 minutes, click it to reset your password</p>
        <a href=${resetLink}>${resetLink}</a>
      `
    });
    res.status(200).json({ message: "Sent password reset email" });
  } catch (error) {
    next(error);
  }
});

router.get('/reset-password-page', async (req, res, next) => {
  const { token } = req.query;
  try {
    if (!token) {
      throw new AppError("Missing token", 400);
    }
    jwt.verify(token as string, process.env.JWT_SECRET as string);
    res.sendFile(path.resolve(__dirname, '..', 'public', 'reset-password.html'));
  } catch (error) {
    if (error instanceof TokenExpiredError) {
      next(new AppError("Password reset session expired, please get another link", 401));
    } else {
      next(error);
    }
  }
});

router.post("/reset-password-page", async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) 
      throw new AppError("Missing token or new password", 400);

    const decoded = jwt.verify(token, String(process.env.JWT_SECRET)) as { userId: string };
    if (!decoded) throw new AppError("Invalid token", 401);
    
    const user = await User.findById(decoded.userId);
    if (!user) throw new AppError("User not found", 404);
    
    user.password = newPassword;
    await user.save();
    
    res.status(200).json({ message: "password reset was successful" });
  } catch (error) {
    if (error instanceof TokenExpiredError) {
      next(new AppError("Password reset session expired, please get another link", 401));
      return;
    } 
    if (error instanceof AppError) {
      next(error);
      return;
    }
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
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    // we need the "as" to tell typescript that there is a userId in the decoded jwt
    const decoded = jwt.verify(token, String(process.env.JWT_SECRET)) as { userId: string };

    const user = await User.findById(decoded.userId);

    if (!user) {
      res.status(401).json({ message: 'User not found or does not exist' });
      return;
    }

    req.user = user;
    next();
  } catch (error : unknown) {
    next(error);
  }
};

export default router;