import express from "express";
import router from "./routers/index.router";
import { errorHandler } from "./middleware/error.middleware";

const app = express();

app.use("/api", router);
app.use(errorHandler);

export default app;