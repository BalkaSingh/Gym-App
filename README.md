# Easy workout app

Made by Balkaran Singh Khosa, Johakim Fontaine Barboza, Prabhjot Aulakh, and Kristian Garkov.

Easy Workout App is a fitness companion app designed to help users track and optimize their workouts. 
It features an exercises page with filtering options, allowing users to easily find exercises that fit their needs. 
Users can create, edit, delete personal workouts and favorite any workouts, 
as well as log completed workouts to track progress over time with visualized progression data.

Additionally, the app includes an AI-powered feature that enhances workout planning. 
The AI generates a workout suggestion according to the user's inputs.

AI Suggestion tab 
![AI tab images](assets/AI-tab.png)

## JOHAKIM ADD IMAGE HERE FOR AI RESULT WITH THE MARKDOWN SHOWING


Tech Stack:
- Language: TypeScript
- Front-end: React Native, Expo
- Back-end: Node.js, Express
- Database: MongoDB

## Setting up an emulator

To setup an emulator for testing the app, follow the instructions at the following link to setup your environment: https://docs.expo.dev/get-started/set-up-your-environment/?platform=android&device=simulated. Follow the steps up to and including step 5 under 'Set up an emulator'.

Make sure to also install 'Android SDK Command-line tools (latest)' under SDK tools in the step above in 
order to have the `adb` command available 

## Running the deployed artifacts

To run the apk file on an emulator, first start up the emulator. Then, download the APK from the following link: https://expo.dev/artifacts/eas/s5tZ6PpqaC9yx7o6mxsATo.apk. Open a new terminal as an administrator and type the command `adb devices` to check if the emulator is running. Then, run `adb install *path-to-apk-file*`, replacing the path with the location of the APK file on your computer.

After that, the app will be downloaded to the emulator. Click on it to open it.

## Running the app locally

### Building the app

To run the app on your local device, first clone this repo. Then, to install all the dependencies, run `npm run build` in the project root.

### Running the app

To run the app on a local machine with a local server, clone this repo and create a .env file in the `server` directory with a valid `ATLAS_URI` environment variable containing your MongoDB Atlas connection string. You will also need a valid Azure token for the blob storage for storing images. Add that in the .env file as well with the name `AZURE_SAS`. After that, start up the server by running `npm run start` in the project root.

Then, run `npm run client` in the project root to start the app. Follow the instructions in the console to open the app in your desired environment (web view, Android emulator, physical device).


## Champion Features
Each teammate highlights their champion feature, showcasing their key contribution to the project. Below are the features and where to find them in the code or app.

### AI-Powered Workout Assistant - Balkaran Singh Khosa & Johakim Fontaine Barboza
Feature: The AI assistant provides a workout recommendation based on user inputs(e.g. experience level, workout duration, etc). It has a limit of 2 daily tries per user. Aditionally, this feature was suppose to be more developped where it took our database exercises and created & pushed workouts for user in the DB. Navigate to [Why AI API for Dataset Processing Was Not Implemented](#why-ai-api-for-dataset-processing-was-not-implemented) for more information

Code Location: 
- Check the AI backend logic in [/server/routers/ai.router.ts](/server/routers/ai.router.ts).
- Check the frontend code in [/easyworkout/app/(tabs)/ai/index.tsx](/easyworkout/app/(tabs)/ai/index.tsx).

How to See It in Action:

- Navigate to the AI suggestion tab in the app.
- Input workout preferences by selecting from the dropdowns and entering workout duration.
- The AI will generate a personalized workout suggestion.

## Health Check & Monitoring

For our health check, we decided to go with https://betteruptime.com/ to monitor our deployed app's uptime. The reason we went with this one is because it is the one that all of us used in our software deployment lab, so we were already familiar with it.


## Attributions

- **Gemini AI API**: The AI suggestions are generated using the **Gemini AI API**. For more information, visit the [Google AI for Developers](https://ai.google.dev/gemini-api/docs#node.js) documentation.

- **React Native**: This app is developed using **React Native**, a framework for building cross-platform mobile applications. For more information, visit the [React Native website](https://reactnative.dev/).

- **Expo**: The project uses **Expo** for easier development and deployment of React Native apps. Learn more about [Expo](https://expo.dev/).

- **Icons**: Icons used in the project are sourced from **Expo vector-icons** on github. For more information, visit the [IonIcons github](https://github.com/expo/vector-icons/blob/master/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json).


## Why AI API for Dataset Processing Was Not Implemented
While designing this project, one of the planned features was to integrate an AI API capable of:

- Accepting large input files (datasets)

- Processing them using advanced AI models

- Automatically pushing the processed objects/results into my database

**However, after thorough research and testing, this feature was not achiveable due to the following reasons:**

### 1 : Free AI API Limitations
- All free AI APIs currently available have strict limitations on file sizes and payloads.

- Most free-tier APIs either only accept small text inputs (often have a maximum at 2,000-4,000 characters) or only support very limited file uploads with strict rate limits (limited amount of free credits).

### 2 : Lack of DB Integration on Free Plans
- APIs that offer automatic backend-to-database integrations or data processing pipelines (like for example Google Cloud AI or AWS AI services) require paid tiers or cloud credits.

- Free services are primarily demonstration tools and do not allow programmatic pushes to external databases.

### Conclusion
Due to these constraints and project rules (free APIs only because money charges not allowed), we made the decision to leave out this feature and instead focus on simple text suggestions with small API requests using a form. 

If in the future the project evolves to be financed by ourselves or new AI models are made, this feature can be verified and implemented.