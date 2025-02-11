import app from "..";
import "dotenv/config";
import { Server } from "http";
import mongoose from 'mongoose';

const port: string = process.env.PORT || "3000";
const dbUrl = process.env.ATLAS_URI;

(async () => {
    if (dbUrl === undefined) {
        console.error("Invalid connection string.");
        process.exit();
    }
  
    try {
        await mongoose.connect(dbUrl);
        console.log('Connected to MongoDB Atlas')
    } catch (error) {
        console.error(error);
        console.dir(error);
        process.exit();
    }
 })();

try {
    const connection: Server = app.listen(port, (): void => {
        console.log(`Server running on port ${port}`);
    });
    process.on("SIGINT", (): void => {
        connection.close((): void => console.log("Server stopped"));
    });
} catch (error: unknown) {
    console.error(error);
    console.dir(error);
    process.exit();
}
