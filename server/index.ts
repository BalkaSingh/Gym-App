import express from "express";
import exerciseRouter from "./routers/exercise.router";
import workoutRouter from "./routers/workout.router";
import userRouter from "./routers/user.router";
import authRouter from './routers/auth.router';
import progressRouter from './routers/progress.router';
import { errorHandler } from "./middleware/error.middleware";
import aiSuggestionsRoutes from "./routers/ai.router";
import cors from "cors";
import path from "path";
import cookieParser from "cookie-parser";
import { BlobServiceClient} from '@azure/storage-blob';
import nodemailer from "nodemailer";
import "dotenv/config";
import swaggerJsDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";
import mongoose from "mongoose";
import cron from 'node-cron';
import resetAILimit from "./cron/reset-ai-limit";

// Azure blob setup
const sasToken = process.env.AZURE_SAS;
const containerName = process.env.AZURE_BLOB_CONTAINER || "helloblob";
const storageAccountName = process.env.AZURE_STORAGE_ACCOUNT || "620gymapp";
const blobPublicUrl = `https://${storageAccountName}.blob.core.windows.net/${containerName}/`;
const blobService = new BlobServiceClient(`https://${storageAccountName}.blob.core.windows.net/?${sasToken}`);
const containerClient = blobService.getContainerClient(containerName);

// email setup
const transport = nodemailer.createTransport({
    port: 587,
    host: "smtp-relay.brevo.com",
    auth: {
        user: process.env.BREVO_LOGIN_CRED,
        pass: process.env.BREVO_PASS_CRED
    }, 
    secure: false
});

// swagger setup
const options = {
    definition: {
        openapi: '3.0.0',
        info: {
            title: '620 EasyWorkout API',
            version: '1.0.0',
            description: 'API for final 620 workout application'
        },
        servers: [
            {
                url: 'http://localhost:8080'
            },
            {
                url: 'https://620easyworkout-hxb5c9d9bqbzehbr.canadacentral-01.azurewebsites.net'
            }
        ]
    },
    apis: [
        'routers/auth.router.ts',
        'routers/user.router.ts',
        'routers/exercise.router.ts',
        'routers/workout.router.ts',
        'routers/progress.router.ts'
    ]
};
const swagger = swaggerJsDoc(options);

const app = express();
app.use(cookieParser());
app.use(cors());
app.use(express.json());
app.use(express.static("../easyworkout/dist"));

app.use("/api/auth", authRouter);
app.use("/api/exercises", exerciseRouter);
app.use("/api/workouts", workoutRouter);
app.use("/api/user", userRouter);
app.use("/api/progress", progressRouter);
app.use("/api/ai", aiSuggestionsRoutes);
app.use('/documentation', swaggerUi.serve, swaggerUi.setup(swagger));
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public/index.html"));
});
app.use(errorHandler);

app.get("/health", (req, res) => {
    const date = new Date();
    const response = {
        time: date.toString(),
        status: "200 OK",
        message: "Server is up."
    }

    res.set("Cache-Control", "max-age=300");
    res.status(200).json(response);
});

app.get("/health-db", async (req, res, next) => {
    const date = new Date();
    const response = {
        time: date.toString(),
        status: "200 OK",
        message: "Database is up."
    }
    let status = 200;

    try {
        // Ready state 1 means the database is connected.
        if (mongoose.connection.readyState !== 1) {
            response.status = "400 Bad Request";
            response.message = "Database is not connected.";
            status = 400;
        }

        res.set("Cache-Control", "max-age=300");
        res.status(status).json(response);
    } catch (e) {
        next(e);
    }
});
// from https://dev.to/thesohailjafri/how-to-schedule-cron-job-in-nodejs-expressjs-2flm
// cron job to reset AI request limit, will run every day at midnight
cron.schedule('0 0 * * *', resetAILimit);

export {app, containerClient, blobPublicUrl, transport};
