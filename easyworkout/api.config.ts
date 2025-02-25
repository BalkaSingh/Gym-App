import { Platform } from 'react-native';

const getApiHost = () => {
    // if we run the app locally, in development mode, we use the local server
    if (process.env.NODE_ENV === "development") {
        if (Platform.OS === 'android') {
            return 'http://10.0.2.2:3000';
          }
        return 'http://localhost:3000';
    }
    return "https://620easyworkout-hxb5c9d9bqbzehbr.canadacentral-01.azurewebsites.net";
}


export const API_HOST = getApiHost();
