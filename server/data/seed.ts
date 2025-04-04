/* eslint-disable @typescript-eslint/no-unused-vars */

import * as fsPromise from 'node:fs/promises';
import * as fs from 'node:fs';
import * as path from 'node:path';
import mongoose from 'mongoose';
import { parse } from 'csv-parse';
import 'dotenv/config';
import Exercise from '../models/exercise';
import User from '../models/user';
import Workout from '../models/workout';
import bcrypt from 'bcrypt';
import WorkoutLog from '../models/workoutLog';
 
/**
 * Deletes workout from DB
 * @return {Promise<void>} 
 */
const deleteWorkouts = async (): Promise<void> => {
    await Workout.deleteMany();
}

/**
 * Deletes exercises from DB
 * @return {Promise<void>} 
 */ 
const deleteExercises = async (): Promise<void> => {
    await Exercise.deleteMany();
}

/**
 * Deletes users from DB
 * @return {Promise<void>} 
 */
const deleteUsers = async (): Promise<void> => {
    await User.deleteMany();
}

const deleteLogs = async () => {
    await WorkoutLog.deleteMany();
}

/**
 * Checks if a file path extension is csv
 * @param {String} filePath - CSV path
 */
const isCSV = (filePath: string): boolean => {
    return path.extname(filePath) === ".csv";
}

/** 
 * Checks if a file path is accessible 
 * @param {String} filePath - CSV path
 */
const isPathValid = async (path: string): Promise<boolean> => {
    try {
        await fsPromise.access(path);
        return true;
    } catch(e) {
        return false;
    }
}

/**
 * Checks if the CSV passed into the script is actually good
 * @param {String} path - CSV path
 */
const isValidCSV = async (path: string): Promise<boolean> => {
    const validPath = await isPathValid(path);
    const isCSVFile = isCSV(path);
    return validPath && isCSVFile;
}

/**
 * Adds users in bulk
 */
const addUsers = async (): Promise<void> => {
    const password = 'password';
    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash(password, salt);
    const userData = [
        { email: 'prabhjot.aulakh@dawsoncollege.qc.ca', username: 'prabhjot', password: hash, aiRequestsLeft: 99 },
        { email: 'balkaran.khosa@dawsoncollege.qc.ca', username: 'balkaran', password: hash, aiRequestsLeft: 99 },
        { email: 'johakim.fontainebarboza@dawsoncollege.qc.ca', username: 'johakim', password: hash, aiRequestsLeft: 99 },
        { email: 'kristian.garkov@dawsoncollege.qc.ca', username: 'kristian', password: hash, aiRequestsLeft: 99 }
    ];
    await User.insertMany(userData);
}

/**
 * Adds exercises in bulk
 * @param {String} path - Path of CSV where exercises are
 */
const addExercises = async (path: string): Promise<void> => {
    const headers = ["id", "title", "desc", "type", "bodyPart", "equipment", "level", null, null];
    const parsed = fs.createReadStream(path).pipe(parse({
            delimiter: ",",
            fromLine: 2,
            columns: headers,
        })
    );
    const exercises = [];
    for await (const { title, desc, type, bodyPart, equipment, level } of parsed) {
        exercises.push({ title, description: desc, type, bodyPart, equipment, level });
    }
    await Exercise.insertMany(exercises);
};

/**
 * Adds workouts in bulk
 */
const addWorkoutsToEveryUser = async (): Promise<void> => {
    const description = 'Lorem ipsum odor amet, consectetuer adipiscing elit. Laoreet leo vestibulum donec orci dis. Magna ornare magna vestibulum potenti tellus purus dapibus.';
    const users = await User.find({ username: { $in: ['prabhjot', 'balkaran', 'johakim', 'kristian'] } });
    const exercises = await Exercise.find();
    const get5RandomExercises = () => {
        return exercises
            .sort(() => Math.random() - 0.5)
            .slice(0, 10)
            .map(exercise => ({
                exercise: exercise._id,
                reps: Math.floor(Math.random() * 12) + 1,
                sets: Math.floor(Math.random() * 4) + 1,
                weight: Math.floor(Math.random() * 10) + 1,
            }));
    };
    const workoutsToInsert = users.flatMap(user =>
        Array.from({ length: 10 }, (_, i) => ({
            name: `${user.username} workout #${i + 1}`,
            description,
            exercises: get5RandomExercises(),
            user: user._id,
            isPublic: true,
            favoritesCount: Math.floor(Math.random() * 100) + 1
        }))
    );
    const insertedWorkoutsIds = await Workout.insertMany(workoutsToInsert);
    const promisesToFavourite3WorkoutsForEachUser = users.flatMap(user => {
        const threeRandomWorkouts = insertedWorkoutsIds.sort(() => Math.random() - 0.5).slice(0, 3);
        return User.findOneAndUpdate({_id: user._id}, { $set: { favoriteWorkouts: threeRandomWorkouts } })
    });
    await Promise.all(promisesToFavourite3WorkoutsForEachUser);
}; 

// https://stackoverflow.com/questions/31378526/generate-random-date-between-two-dates-and-times-in-javascript
const addWorkoutLogsToEveryUser = async () => {
    const users = await User.find({ username: { $in: ['prabhjot', 'balkaran', 'johakim', 'kristian'] } });
    const workouts = await Workout.find();
    
    const minDate = new Date(new Date('2024-01-01').toDateString()); // jan 01 2024
    const maxDate = new Date(new Date('2025-04-07').toDateString()); // apr 07 2025
    
    const randomWorkout = () => workouts.sort(() => Math.random() - 0.5)[0];
    const randomDate = () => new Date(+minDate.getTime() + Math.random() * (maxDate.getTime() - minDate.getTime()));

    const logs = [];

    // give each user 30 completed workouts between january and march
    for (let i = 0; i < 24; i++) {
        logs.push(new WorkoutLog({
            user: users[0]._id,
            workout: {...randomWorkout()},
            completedOn: new Date(randomDate().toDateString())
        }));
    }

    for (let i = 0; i < 24; i++) {
        logs.push(new WorkoutLog({
            user: users[1]._id,
            workout: {...randomWorkout()},
            completedOn: new Date(randomDate().toDateString())
        }));
    }

    for (let i = 0; i < 24; i++) {
        logs.push(new WorkoutLog({
            user: users[2]._id,
            workout: {...randomWorkout()},
            completedOn: new Date(randomDate().toDateString())
        }));
    }

    for (let i = 0; i < 24; i++) {
        logs.push(new WorkoutLog({
            user: users[3]._id,
            workout: {...randomWorkout()},
            completedOn: new Date(randomDate().toDateString())
        }));
    }

    await WorkoutLog.insertMany(logs);
};

(async () => {
    try {
        if (process.env.ATLAS_URI === undefined) throw new Error("Invalid connection string.");
        if (process.argv.length != 3) throw new Error("Invalid number of arguments");
        if (!isValidCSV(process.argv[2])) throw new Error("CSV file not found, or is invalid");
        
        await mongoose.connect(process.env.ATLAS_URI);
        console.log("Connected to db");

        console.log("Deleting workouts...");
        await deleteWorkouts();
        console.log("Deleted workouts");

        console.log("Deleting exercises...");
        await deleteExercises();
        console.log("Deleted exercises");

        console.log("Deleting users...");
        await deleteUsers();
        console.log("Deleted users");

        console.log("Deleting logs...");
        await deleteLogs();
        console.log("Deleted logs");

        console.log("Adding users...");
        await addUsers(); 
        console.log("Added users");

        console.log("Adding exercises...");
        await addExercises(process.argv[2]);
        console.log("Added exercises");

        console.log("Adding workouts...");
        await addWorkoutsToEveryUser();
        console.log("Added workouts for every user");
        
        console.log("Adding workout logs for everyone...");
        await addWorkoutLogsToEveryUser();
        console.log("Added workout logs for every user");

        process.exit(0);
    } catch (error) {
        console.error(error);
        console.dir(error);
        process.exit();
    }
})();