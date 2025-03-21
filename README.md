# Easy workout app

Made by Balkaran Singh Khosa, Johakim Fontaine Barboza, Prabhjot Aulakh, and Kristian Garkov.

This is a simple comment and image posting app. There are 2 forms that publish messages and images connected to a username to a Mongo database. There are also 2 tabs where the comments and images are retrieved from the database and displayed in the app. This app was built with React Native on the front-end, and Node/Express/MongoDB on the back-end.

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


## Attributions

- **Gemini AI API**: The AI suggestions are generated using the **Gemini AI API**. For more information, visit the [Google AI for Developers](https://ai.google.dev/gemini-api/docs#node.js) documentation.

- **React Native**: This app is developed using **React Native**, a framework for building cross-platform mobile applications. For more information, visit the [React Native website](https://reactnative.dev/).

- **Expo**: The project uses **Expo** for easier development and deployment of React Native apps. Learn more about [Expo](https://expo.dev/).

- **Icons**: Icons used in the project are sourced from **Expo vector-icons** on github. For more information, visit the [IonIcons github](https://github.com/expo/vector-icons/blob/master/build/vendor/react-native-vector-icons/glyphmaps/Ionicons.json).


