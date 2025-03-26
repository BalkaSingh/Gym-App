import {app} from "..";
import "dotenv/config";
import { Server } from "http";
import mongoose from "mongoose";

const dbUrl = process.env.ATLAS_URI;
const port = process.env.PORT || "8080";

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
        console.log(`Server listening on http://localhost:${port}`);
    });
    process.on("SIGINT", (): void => {
        connection.close((): void => console.log("Server stopped"));
        mongoose.disconnect();
    });
} catch (error: unknown) {
    console.error(error);
    console.dir(error);
    process.exit();
}
