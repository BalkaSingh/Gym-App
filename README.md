# Easy workout app

Made by Balkaran Singh Khosa, Johakim Fontaine Barboza, Prabhjot Aulakh, and Kristian Garkov.

Easy Workout App **cross-platform** is a fitness companion app designed to help users **track, discover and optimize** their workouts.

![workout on android](assets/example-workout-andorid.png){height=600px}
![workout on ios](assets/example-workout-ios.png){height=600px}
![workout on web](assets/example-workout-web.png){height=600px}

It features an exercises page with filtering options, allowing users to easily **find exercises that fit their needs**.

![exercises page](assets/exercises.png){height=600px}

Users can **create, edit, delete personal workouts** and favorite any workouts as well as **log completed workouts to track progress** over time with **visualized progression data**.

![workout progression](assets/progression.png){height=600px}

The app features our own **custom made authentication system** with **email verification** as well as **access/refresh token implementation**.

Additionally, the app includes an **AI-powered** feature that enhances workout planning.
The **AI generates a workout suggestion** according to the user's inputs.

**AI Suggestion Tab**

![AI tab images](assets/AI-tab.png){height=600px}
![AI tab results](assets/AI-results.png){height=600px}

Tech Stack:

- Language: TypeScript
- Front-end: React Native, Expo
- Back-end: Node.js, Express
- Database: MongoDB

## Running the App

The can be run in one of 3 ways

1. [Run the APK file on your Android Device](#run-the-apk-on-your-own-android-device) *(easy)*
2. [Run the web version of the app on your browser](#run-the-web-version-of-the-app-on-your-browser) *(easy)*
3. [Run the APK on your computer using Android Studio with an emulator](#run-the-apk-on-your-computer-using-android-studio-with-an-emulator) *(advanced)*

## Run the APK on your own Android Device

To run the apk on your android device, download the APK from the following link: <https://expo.dev/artifacts/eas/jhS4Uvx5bcoH6iVs8kUZAX.apk>. Then, open the APK on your phone and click install.

In the future, we plan to make the app available on the Google Play store.

## Run the web version of the app on your browser

To access the web version of the app, simply go to <https://620easyworkout-hxb5c9d9bqbzehbr.canadacentral-01.azurewebsites.net/>

## Run the APK on your computer using Android Studio with an emulator

### Setting up an emulator

To setup an emulator for the app, follow the instructions at the following link to setup your environment: <https://docs.expo.dev/get-started/set-up-your-environment/?platform=android&device=simulated>. Follow the steps **up to and including** step 5 under "Set up an emulator".

Make sure to also install 'Android SDK Command-line tools (latest)' under SDK tools in the step above in order to have the `adb` command available.

### Running the APK

To run the APK file on an emulator, first start up the emulator. Then, download the APK from the following link: <https://expo.dev/artifacts/eas/qDGbF5c3oeBWUWf4QT8mg9.apk>. Open a new terminal as an administrator and type the command `adb devices` to check if the emulator is running. Then, run `adb install *path-to-apk-file*`, replacing the path with the location of the APK file on your computer.

After that, the app will be downloaded to the emulator. Click on it to open it.

Alternatively, you could use the `File -> Profile and Debug APK` option available inside android studio to open the app inside of android studio itself.

## Building the app locally

### Building the app

To build the app on your local device, first clone this repo. Then, to install all the dependencies, run `npm run build` in the project root.

Additionally, you might have to run `npx expo install --check` inside of the `easyworkout/` directory.

### Running the app

To run the app on a local machine with a local server, first create a `.env` file in the `server/` directory with the following variables:

1. A valid `ATLAS_URI` variable containing your MongoDB Atlas connection string
2. A valid `AZURE_SAS` token for blob storage that is used for storing images.
3. A valid `BREVO_LOGIN_CRED` and `BREVO_PASS_CRED` for the email verification service.
4. An `EMAIL` email address associated with your Brevo service
5. A `JWT_SECRET` key used for authentication
6. A valid `GEMINI_API_KEY` used for the AI workout generation feature

Now, seed the Mongo DB by running `npm run seed` from within the `server/` directory.

After that, start up the server by running `npm run start` in the project root.

Then, run `npm run client` in the project root to start the app. Follow the instructions in the console to open the app in your desired environment (web view, Android emulator, IOS emulator, physical device).

## Running the server locally

As of right now, we are using a development deployment of our API (View Development Deployment below). 
If you wish to run the server locally on localhost 8080, you must change the api.config.ts file inside the 
easyworkout folder to the following: 

```js
const getApiHost = () => {
  // If we run the app locally, in development mode, we use the development server.
  if (process.env.NODE_ENV === "development") {
    if (Platform.OS === "android") {
      return "http://10.0.2.2:8080" // localhost is mapped to this IP in android emulator
    } else if (Platform.OS === "web") {
      return "http://localhost:8080"
    } else {
      return "https://final-project-gym-app.onrender.com"
    }
  } else {
    return "https://620easyworkout-hxb5c9d9bqbzehbr.canadacentral-01.azurewebsites.net";
  }
}
export const API_HOST = getApiHost();
```

## Champion Features

Each teammate highlights their champion feature, showcasing their key contribution to the project. Below are the features and where to find them in the code or app.

### AI-Powered Workout Assistant - Balkaran Singh Khosa & Johakim Fontaine Barboza

Feature: The AI assistant provides a workout recommendation based on user inputs(e.g. experience level, workout duration, etc). It has a limit of 2 daily tries per user. Additionally, this feature was suppose to be more advanced and use the exercises in our database to create and save a workout for the use. Navigate to [Why AI API for Dataset Processing Was Not Implemented](#why-ai-api-for-dataset-processing-was-not-implemented) for more information.

Code Location:

- Check the AI backend logic in [/server/routers/ai.router.ts](/server/routers/ai.router.ts).
- Check the frontend code in [/easyworkout/app/(tabs)/ai/index.tsx](/easyworkout/app/(tabs)/ai/index.tsx).

How to See It in Action:

- Register a new account or Login with an existing one.
- Navigate to the AI suggestion tab in the app.
- Input workout preferences by selecting from the dropdowns and entering workout duration.
- The AI will generate a personalized workout suggestion.
- The amount of AI uses resets every day at midnight using a cron job or can also be manually reset by rerunning the seeding script.

### Custom Authentication System - Prabhjot Aulakh & Johakim Fontaine Barboza

Feature: We implemented our own authentication system from scratch featuring encryption, email verification, sessions and JWT access/refresh tokens. This allows users to securely create their account and stay logged in for extended periods of times without having to reauthenticate themselves and without relying on authentication company providers like google or facebook authentication.

Code Location:

- Check the backend authentication and email logic in [/server/routers/auth.router.ts](/server/routers/auth.router.ts)
- Check the model used to store Users in the database at [/server/models/user.ts](/server/models/user.ts)
- Check the frontend implementation of the authentication and sessions in [/easyworkout/components/auth/ctx.tsx](/easyworkout/components/auth/ctx.tsx)
- Examples of the authentication taking place can be found in any page where the the user needs to be logged in to access it.

How to See It in Action:

- Go to the Login/Register tab found at the bottom of the screen.
- Create or Login to an account.
- You can now access the rest of the app and will not be asked to reauthenticate yourself unless close the app and don't use it for over a week.
- Additionnally, when creating a new account, input an email to receive a verification code for email verification
- If you forget your password on the login page, click on reset password and follow the steps to receive a 15-minute link by email to reset your password

### Web Version of Our App - Kristian Garkov

Feature: Using a package called react-native-web, the app is able to be run on a web browser as well as mobile devices. There had to be changes made to the styling of the pages, and some of the functionality. For example, editing workouts is handled differently on mobile vs web, and picking dates is also different. 

Code Location:

- Check the exercises page being rendered differently on mobile vs web in [/easyworkout/app/(tabs)/exercises.tsx](/easyworkout/app/(tabs)/exercises.tsx)
- Check the workouts page being rendered differently on mobile vs web in [/easyworkout/app/(tabs)/index.tsx](/easyworkout/app/(tabs)/index.tsx)

How to See It in Action:

- Simply open the URL of our deployed app and compare it to the mobile version.

## Health Check & Monitoring

For our health check, we decided to go with <https://betteruptime.com/> to monitor our deployed app's uptime. The reason we went with this one is because it is the one that all of us used in our software deployment lab, so we were already familiar with it.

## Development Deployment

For our development deployment, we decided to use Render. We chose it because it is very easy to work with, and it makes it so that we don't need to add a new step to our pipeline, since it automatically redeploys our app when a new commit is made. We chose to listen to commits on our staging branch, since that is where all of our new changes are pushed to once everyone approves the code.

Render URL: https://final-project-gym-app.onrender.com/

## Attributions

- **Gemini AI API**: The AI suggestions are generated using the **Gemini AI API**. For more information, visit the [Google AI for Developers](https://ai.google.dev/gemini-api/docs#node.js) documentation.

- **React Native**: This app is developed using **React Native**, a framework for building cross-platform mobile applications. For more information, visit the [React Native website](https://reactnative.dev/).

- **Expo**: The project uses **Expo** for easier development and deployment of React Native apps. Learn more about [Expo](https://expo.dev/).

- **Icons**: Icons used in the project are sourced from **Expo vector-icons** on github. For more information, visit the [IonIcons github](https://github.com/expo/vector-icons/blob/master/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json).

- **Brevo**: The email verification codes are automatically sent using the [Brevo Messaging API](https://www.brevo.com/products/transactional-email/).

- **Markdown Display**: The [react-native-markdown-display](https://www.npmjs.com/package/react-native-markdown-display) was used to allow rendering Markdown inside React Native.

## Why AI API for Dataset Processing Was Not Implementedi

While designing this project, one of the planned features was to integrate an AI API capable of:

- Accepting large input files (datasets)

- Processing them using advanced AI models

- Automatically pushing the processed objects/results into my database

**However, after thorough research and testing, this feature was not achievable due to the following reasons:**

### 1 : Free AI API Limitations

- All free AI APIs currently available have strict limitations on file sizes and payloads.

- Most free-tier APIs either only accept small text inputs (often have a maximum at 2,000-4,000 characters) or only support very limited file uploads with strict rate limits (limited amount of free credits).

### 2 : Lack of DB Integration on Free Plans

- APIs that offer automatic backend-to-database integrations or data processing pipelines (like for example Google Cloud AI or AWS AI services) require paid tiers or cloud credits.

- Free services are primarily demonstration tools and do not allow programmatic pushes to external databases.

### Conclusion

Due to these constraints and project rules (free APIs only because money charges not allowed), we made the decision to leave out this feature and instead focus on simple text suggestions with small API requests using a form.

If in the future the project evolves to be financed by ourselves or new AI models are made, this feature can be verified and implemented.
