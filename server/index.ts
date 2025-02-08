import express from "express";
import router from "./routers/index.router";
import { errorHandler } from "./middleware/error.middleware";
import cors from "cors";

const app = express();

app.use(cors());
app.use("/api", router);
app.use(errorHandler);

export default app;