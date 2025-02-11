import express from "express";
import index from "./routers/index.router";
import auth from "./routers/auth.router";
import { errorHandler } from "./middleware/error.middleware";
import cors from "cors";

const app = express();

app.use(cors());
app.use(express.json());
app.use("/api", index);
app.use("/auth", auth);
app.use(errorHandler);

export default app;