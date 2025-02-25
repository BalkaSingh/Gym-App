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

const app = express();


app.use(cookieParser());
app.use(cors());
app.use(express.json());
app.use("/api", index);
app.use("/auth", auth);
app.use("/user", user);
app.use(errorHandler);

// static files to server
app.use(express.static('public'));
app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public/index.html"));
});

app.get("/confirm-email", (req, res) => {
    res.sendFile(path.join(__dirname, "public/confirm-email.html"));
});


export {app, containerClient, blobPublicUrl, transport};