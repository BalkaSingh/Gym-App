import express from "express";
import index from "./routers/index.router";
import auth from "./routers/auth.router";
import user from "./routers/user.router";
import { errorHandler } from "./middleware/error.middleware";
import cors from "cors";
import path from "path";
import cookieParser from "cookie-parser";
import { BlobServiceClient} from '@azure/storage-blob';
import nodemailer from "nodemailer";
import "dotenv/config";
import swaggerJsDoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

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
        'routers/exercise.router.ts'
    ]
};
const swagger = swaggerJsDoc(options);

const app = express();

app.use('/documentation', swaggerUi.serve, swaggerUi.setup(swagger));
app.use(cookieParser());
app.use(cors());
app.use(express.json());
app.use("/api", index);
app.use("/auth", auth);
app.use("/user", user);
app.use(errorHandler);

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public/index.html"));
});

export {app, containerClient, blobPublicUrl, transport};