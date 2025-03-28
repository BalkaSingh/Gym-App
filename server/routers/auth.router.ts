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
import { IncomingHttpHeaders } from "http";

// this is to add the user to the request object
export interface AuthRequest extends Request {
  // string, string is username and password
  user?: IUser;
  // custom header for refresh token from https://javascript.plainenglish.io/how-to-create-custom-headers-with-express-and-typescript-b964d3f0be89
  headers           : IncomingHttpHeaders & {
    refresh?: string
  }
}

const router = Router();

/**
 * Generates a random 4 digit verification code
 */
const random4digitCode = (): number => Math.floor(1000 + Math.random() * 9000);

/**
 * @swagger
 * /api/auth/generate-email-verification-code:
 *   post:
 *     summary: Generate and send an email verification code
 *     description: >
 *       Generates a 4-digit verification code and sends it to the provided email address
 *       if the email and username are not already in use.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: The email address to send the verification code to.
 *                 example: "user@example.com"
 *               username:
 *                 type: string
 *                 description: The username associated with the account.
 *                 example: "john_doe"
 *     responses:
 *       200:
 *         description: Email verification code sent successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "email has been sent"
 *       400:
 *         description: Bad request (missing email or username is already taken).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Email is required"
 *       500:
 *         description: Internal server error (failure in sending email or database update).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Internal server error"
 */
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

/**
 * @swagger
 * /api/auth/verify-email-verification-code:
 *   post:
 *     summary: Verify an email verification code
 *     description: Validates the provided verification code for the given email. If the code is correct and not expired, the email is verified.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: The email address associated with the verification code.
 *                 example: "user@example.com"
 *               code:
 *                 type: integer
 *                 description: The 4-digit verification code sent to the email.
 *                 example: 1234
 *     responses:
 *       200:
 *         description: Email verification successful.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "email validation was successful"
 *       400:
 *         description: Bad request (missing email/code or invalid code).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Verification code is not valid"
 *       401:
 *         description: Unauthorized (expired verification code).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Verification code is expired"
 *       404:
 *         description: Not found (no verification code available for the email).
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "No code available for email user@example.com"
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

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     description: Creates a new user account with a username, password, and email. Returns a JWT token and sets it in an HTTP-only cookie.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *               - email
 *             properties:
 *               username:
 *                 type: string
 *                 description: The desired username for the new user.
 *                 example: "john_doe"
 *               password:
 *                 type: string
 *                 format: password
 *                 description: The user's password.
 *                 example: "SecurePass123!"
 *               email:
 *                 type: string
 *                 format: email
 *                 description: The user's email address.
 *                 example: "john@example.com"
 *     responses:
 *       201:
 *         description: User successfully registered.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example:
 */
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

      // we create an access token and a refresh token
      const accessToken = jwt.sign({ userId: user.id.toString() }, String(process.env.JWT_SECRET), { expiresIn: '1h' });
      const refreshToken = crypto.getRandomValues(new Uint8Array(32)).toString();
      const refreshTokenExpires = Date.now() + 7 * 24 * 60 * 60 * 1000;

      // save the refresh token and the expiry date in the database right away
      user.refreshToken = refreshToken;
      user.refreshTokenExpires = new Date(refreshTokenExpires);
      await user.save();

      // set the access token in a cookie for web
      res.cookie('accessToken', accessToken, { 
        httpOnly: true,
        sameSite: 'strict',
        // if we get https in production than uncomment this line
        // secure: process.env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60,  // 1 hour, this might be redundant
      });

      // set the refresh token in a cookie for web
      res.cookie('refreshToken', refreshToken, { 
        httpOnly: true,
        sameSite: 'strict',
        // if we get https in production than uncomment this line
        // secure: process.env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60 * 24 * 7,  // 7 day, this might be redundant
      });

      // this is for authorization
      res.setHeader('Authorization', `Bearer ${accessToken}`);
      res.status(201).json({
        status: 'success',
        accessToken,
        refreshToken,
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

/**
 * @swagger
 * /api/auth/signin:
 *   post:
 *     summary: User Sign-in
 *     description: Authenticates a user with their username and password, then returns a JWT token and sets it in an HTTP-only cookie.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - username
 *               - password
 *             properties:
 *               username:
 *                 type: string
 *                 description: The username of the user.
 *                 example: "john_doe"
 *               password:
 *                 type: string
 *                 format: password
 *                 description: The user's password.
 *                 example: "SecurePass123!"
 *     responses:
 *       200:
 *         description: User successfully signed in.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "success"
 *                 token:
 *                   type: string
 *                   example: "eyJhbGciOiJIUzI1..."
 *                 data:
 *                   type: object
 *                   properties:
 *                     user:
 *                       type: object
 *                       properties:
 *                         id:
 *                           type: string
 *                           example: "60a2b2c4f8d1d0b5c88e1234"
 *                         username:
 *                           type: string
 *                           example: "john_doe"
 *                         profilePic:
 *                           type: string
 *                           nullable: true
 *                           example: "https://example.com/profile.jpg"
 *       400:
 *         description: Invalid username or password.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Invalid username or password"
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
 *     security:
 *       - bearerAuth: []
 */
router.post('/signin', async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username }).select('+password').populate('favoriteWorkouts');
    if (!user || !(await bcrypt.compare(password, user.password))) {
      throw new AppError("Invalid username or password", 400);
    }

    // we create an access token (1 hour) and a refresh token (7 days)
    const accessToken = jwt.sign({ userId: user.id.toString() }, String(process.env.JWT_SECRET), { expiresIn: '1m' });
    const refreshToken = crypto.getRandomValues(new Uint8Array(32)).toString();
    const refreshTokenExpires = Date.now() + 7 * 24 * 60 * 60 * 1000;

    // the refresh token and the expiry date are saved in the database
    user.refreshToken = refreshToken;
    user.refreshTokenExpires = new Date(refreshTokenExpires);
    await user.save();

    // set the access token in a cookie for web
    res.cookie('accessToken', accessToken, { 
      httpOnly: true,
      sameSite: 'strict',
      // if we get https in production than uncomment this line
      // secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60,  // 1 hour, this might be redundant
    });

    // set the refresh token in a cookie for web
    res.cookie('refreshToken', refreshToken, { 
      httpOnly: true,
      sameSite: 'strict',
      // if we get https in production than uncomment this line
      // secure: process.env.NODE_ENV === 'production',
      maxAge: 1000 * 60 * 60 * 24 * 7,  // 7 day, this might be redundant
    });

    // also send the tokens in the response for mobile since mobile doesn't use cookies
    res.setHeader('Authorization', `Bearer ${accessToken}`);
    res.status(200).json({
      status: 'success',
      accessToken,
      refreshToken,
      data: {
        user: {
          id: user._id,
          username: user.username,
          imageUrl: user.imageUrl,
          favoriteWorkouts: user.favoriteWorkouts,
        }
      }
    });
  } catch (error) {
    next(error);
  }
});

// inspired from https://medium.com/@techsuneel99/jwt-authentication-in-nodejs-refresh-jwt-with-cookie-based-token-37348ff685bf
/**
 * @swagger
 * /api/auth/refresh:
 *   post:
 *     summary: Refresh authentication tokens
 *     description: Issues new access and refresh tokens using a valid refresh token. Works for both web (cookies) and mobile (body) clients.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: false
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               refreshToken:
 *                 type: string
 *                 description: The refresh token (required for mobile clients only, web clients use cookies).
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *     responses:
 *       200:
 *         description: New tokens generated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "success"
 *                 accessToken:
 *                   type: string
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *                 refreshToken:
 *                   type: string
 *                   example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *       400:
 *         description: Refresh token is missing.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Refresh token required"
 *       401:
 *         description: Invalid or expired refresh token.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Invalid refresh token"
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
router.post('/refresh', async (req, res, next) => {
  try {
    console.log("refresh token");
    let refreshToken : string;

    // for web look at cookies, for mobile look at body
    if (req.cookies.refreshToken) {
      refreshToken = req.cookies.refreshToken;
    } else {
      refreshToken = req.body.refreshToken;
    }

    if (!refreshToken) {
      throw new AppError('Refresh token required', 400);
    }

    // find the user with the refresh token and check if it is not expired
    const user = await User.findOne({ 
      refreshToken,
      refreshTokenExpires: { $gt: Date.now() }
    });

    if (!user) {
      throw new AppError('Invalid refresh token', 401);
    }

    // make the new access token and refresh token
    const newAccessToken = jwt.sign({ userId: user.id.toString() }, String(process.env.JWT_SECRET), { expiresIn: '1m' });
    const newRefreshToken = crypto.getRandomValues(new Uint8Array(32)).toString();
    const newRefreshTokenExpires = Date.now() + 7 * 24 * 60 * 60 * 1000;

    // update the refresh token and expiry date in the database
    user.refreshToken = newRefreshToken;
    user.refreshTokenExpires = new Date(newRefreshTokenExpires);
    await user.save();

    // set new tokens in cookies the already existing cookies (web)
    res.cookie('accessToken', newAccessToken, { 
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 1000 * 60 * 60,
    });

    res.cookie('refreshToken', newRefreshToken, {
      httpOnly: true,
      sameSite: 'strict',
      maxAge: 1000 * 60 * 60 * 24 * 7,
    });

    // send new tokens in the response (mobile)
    res.status(200).json({
      status: 'success',
      newAccessToken: newAccessToken,
      newRefreshToken: newRefreshToken,
    });
  } catch (error) {
    // in case token is expired but not in the database
    if (error instanceof TokenExpiredError) {
      throw new AppError('Invalid refresh token', 401);
    }
    next(error);
  }
});

/**
 * @swagger
 * /api/auth/reset-password-email:
 *   post:
 *     summary: Request a password reset email
 *     description: Sends an email with a password reset link containing a JWT token that expires in 15 minutes.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 description: The email address of the user requesting a password reset.
 *                 example: "user@example.com"
 *     responses:
 *       200:
 *         description: Password reset email sent successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Sent password reset email"
 *       400:
 *         description: Email is missing from the request.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Email is required"
 *       404:
 *         description: The email does not exist in the database.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Email not found"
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

/**
 * @swagger
 * /api/auth/reset-password-page:
 *   get:
 *     summary: Serves the password reset page
 *     description: Validates the JWT token from the query parameter and returns the reset password HTML page.
 *     tags:
 *       - Authentication
 *     parameters:
 *       - in: query
 *         name: token
 *         required: true
 *         schema:
 *           type: string
 *         description: JWT token for password reset verification.
 *     responses:
 *       200:
 *         description: Serves the password reset page.
 *         content:
 *           text/html:
 *             example: "<html>...</html>"
 *       400:
 *         description: Token is missing from the request.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Missing token"
 *       401:
 *         description: Token has expired and is no longer valid.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Password reset session expired, please get another link"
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

/**
 * @swagger
 * /api/auth/reset-password-page:
 *   post:
 *     summary: Reset the user's password using the provided token and new password
 *     description: Validates the provided JWT token and updates the user's password with the new one.
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - token
 *               - newPassword
 *             properties:
 *               token:
 *                 type: string
 *                 description: JWT token for password reset verification.
 *                 example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
 *               newPassword:
 *                 type: string
 *                 description: The new password to be set for the user.
 *                 example: "newPassword123"
 *     responses:
 *       200:
 *         description: Password reset was successful.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "password reset was successful"
 *       400:
 *         description: Missing token or new password.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Missing token or new password"
 *       401:
 *         description: Invalid or expired token.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Password reset session expired, please get another link"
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

/**
 * Middleware for validating a JWT, protecting a route and making it authenticated
 * 
 * @param {AuthRequest} req - Authenticated request 
 * @param {Response} res - Response 
 * @param {NextFunction} next - Authenticated request 
 */
export const protect = async (req : AuthRequest, res : Response, next : NextFunction) => {
  try {
    let accessToken: string;
    
    // mobile use the header, web use the cookie
    if (
      req.headers.authorization &&
      req.headers.authorization.startsWith('Bearer')
    ) {
      // since the Authorization header is written "Bearer the_token" we need to split it
      accessToken = req.headers.authorization.split(' ')[1];
    } else if (req.cookies.token) {
      accessToken = req.cookies.accessToken;
    } else {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    // we need the "as" to tell typescript that there is a userId in the decoded jwt
    const decoded = jwt.verify(accessToken, String(process.env.JWT_SECRET)) as { userId: string };

    const user = await User.findById(decoded.userId);

    if (!user) {
      res.status(401).json({ message: 'User not found or does not exist' });
      return;
    }

    req.user = user;
    next();
  } catch (error : unknown) {
    // if the error is due to the token being expired we need to send a 401 error
    if (error instanceof TokenExpiredError) {
      res.status(401).json({ message: 'Token expired' });
      return;
    }
    next(error);
  }
};

/**
 * @swagger
 * /api/auth/logout:
 *   get:
 *     summary: Log out the user by clearing the session cookie
 *     description: Clears the authentication token cookie and logs out the user.
 *     tags:
 *       - Authentication
 *     responses:
 *       200:
 *         description: Successfully logged out.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Logged out"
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

router.get('/logout', protect, async (req : AuthRequest, res : Response, next : NextFunction) => {
  try {
    // even though user should always be defined here, we check because typescript complains
    if (!req.user) {
      res.status(401).json({ message: 'Unauthorized' });
      return;
    }

    req.user.refreshToken = null;
    req.user.refreshTokenExpires = null;
    await req.user.save();

    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');
    
    res.status(200).json({ message: 'Logged out' });
  } catch (error) {
    next(error);
  }
});
export default router;