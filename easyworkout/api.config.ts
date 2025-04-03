const getApiHost = () => {
    // If we run the app locally, in development mode, we use the development server.
    if (process.env.NODE_ENV === "development") {
        return "http://10.0.2.2:8080"
    }

    return "https://620easyworkout-hxb5c9d9bqbzehbr.canadacentral-01.azurewebsites.net";
}

export const API_HOST = getApiHost();