import app from "..";
import "dotenv/config";
import { Server } from "http";

try {
    const port: string = process.env.PORT || "3000";
    const connection: Server = app.listen(port, (): void => {
        console.log(`Server running on port ${port}`);
    });
    process.on("SIGINT", (): void => {
        connection.close((): void => console.log("Server stopped"));
    });
} catch (error: unknown) {
    console.error(error);
}
