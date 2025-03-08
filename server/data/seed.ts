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
 
const deleteWorkouts = async () => await Workout.deleteMany();
const deleteExercises = async () => await Exercise.deleteMany();
const deleteUsers = async () => await User.deleteMany();

const isCSV = (filePath: string) => path.extname(filePath) === ".csv";

const isPathValid = async (path: string) => {
    try {
        await fsPromise.access(path);
        return true;
    } catch(e) {
        return false;
    }
}

const isValidCSV = async (path: string) => {
    const validPath = await isPathValid(path);
    const isCSVFile = isCSV(path);
    return validPath && isCSVFile;
}
    
const addUsers = async () => {
    const password = 'password';
    const salt = await bcrypt.genSalt(12);
    const hash = await bcrypt.hash(password, salt);
    const userData = [
        { email: 'prabhjot.aulakh@dawsoncollege.qc.ca', username: 'prabhjot', password: hash },
        { email: 'balkaran.khosa@dawsoncollege.qc.ca', username: 'balkaran', password: hash },
        { email: 'johakim.fontainebarboza@dawsoncollege.qc.ca', username: 'johakim', password: hash },
        { email: 'kristian.garkov@dawsoncollege.qc.ca', username: 'kristian', password: hash }
    ];
    await User.insertMany(userData);
}

const addExercises = async (path: string) => {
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

const addWorkoutsToEveryUser = async () => {
    const description = 'Lorem ipsum odor amet, consectetuer adipiscing elit. Laoreet leo vestibulum donec orci dis. Magna ornare magna vestibulum potenti tellus purus dapibus.';
    const users = await User.find({ username: { $in: ['prabhjot', 'balkaran', 'johakim', 'kristian'] } });
    const exercises = await Exercise.find();
    const get10RandomExercises = () => {
        return exercises
            .sort(() => Math.random() - 0.5)
            .slice(0, 10)
            .map(exercise => ({
                exercise: exercise._id,
                reps: Math.floor(Math.random() * 10) + 1,
                sets: Math.floor(Math.random() * 10) + 1,
                weight: Math.floor(Math.random() * 10) + 1,
            }));
    };
    const workoutsToInsert = users.flatMap(user =>
        Array.from({ length: 10 }, (_, i) => ({
            name: `${user.username} workout #${i + 1}`,
            description,
            exercises: get10RandomExercises(),
            user: user._id,
            isPublic: true,
        }))
    );
    const insertedWorkoutsIds = await Workout.insertMany(workoutsToInsert);
    const promisesToFavourite3WorkoutsForEachUser = users.flatMap(user => {
        const threeRandomWorkouts = insertedWorkoutsIds.sort(() => Math.random() - 0.5).slice(0, 3);
        return User.findOneAndUpdate({_id: user._id}, { $set: { favoriteWorkouts: threeRandomWorkouts } })
    });
    await Promise.all(promisesToFavourite3WorkoutsForEachUser);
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

        console.log("Adding users...");
        await addUsers(); 
        console.log("Added users");

        console.log("Adding exercises...");
        await addExercises(process.argv[2]);
        console.log("Added exercises");

        console.log("Adding workouts...");
        await addWorkoutsToEveryUser();
        console.log("Added workouts for every user");
        process.exit(0);
    } catch (error) {
        console.error(error);
        console.dir(error);
        process.exit();
    }
})();

interface ExerciseType {
    title: string,
    desc: string,
    type: string,
    bodyPart: string,
    equipment: string,
    level: string
}
