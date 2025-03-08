/* eslint-disable @typescript-eslint/no-unused-vars */

import * as fsPromise from 'node:fs/promises';
import * as fs from 'node:fs';
import * as path from 'node:path';
import mongoose from 'mongoose';
import { parse } from 'csv-parse';
import 'dotenv/config';
import Exercise from '../models/exercise';
import User, { IUser } from '../models/user';
import Workout from '../models/workout';
 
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
    const userData = [
        { email: 'prabhjot.aulakh@dawsoncollege.qc.ca', username: 'prabhjot', password: 'password' },
        { email: 'balkaran.khosa@dawsoncollege.qc.ca', username: 'balkaran', password: 'password' },
        { email: 'johakim.fontainebarboza@dawsoncollege.qc.ca', username: 'johakim', password: 'password' },
        { email: 'kristian.garkov@dawsoncollege.qc.ca', username: 'kristian', password: 'password' }
    ];
    const promises = userData.map(user => User.create({
        email: user.email,
        username: user.username,
        password: user.password
    }));
    await Promise.all(promises);
}

(async () => {
    try {
        if (process.env.ATLAS_URI === undefined) throw new Error("Invalid connection string.");
        if (process.argv.length != 3) throw new Error("Invalid number of arguments");
        if (!isValidCSV(process.argv[2])) throw new Error("CSV file not found, or is invalid");
        
        await mongoose.connect(process.env.ATLAS_URI);
        await Promise.all([deleteWorkouts, deleteExercises, deleteUsers]);
        await addUsers(); 
    } catch (error) {
        console.error(error);
        console.dir(error);
        process.exit();
    }
})();


async function parseExercises(path: string) {

    const headers = ["id", "title", "desc", "type", "bodyPart", "equipment", "level", null, null];

    console.log("Adding to database...");

    const processFile = async () => {
        const records = [];
        const parser = fs
            .createReadStream(path)
            .pipe(parse({
                delimiter: ",",
                fromLine: 2,
                columns: headers
            }));

        for await (const record of parser) {
            records.push(record);
            await addExercise(record);
        }

        return records;
    }

    const records = await processFile();
    console.log(`${records.length} rows added to the database.`);

    process.exit();
}

async function addExercise(exercise: ExerciseType) {
    try {
        const newExercise = new Exercise({
            title: exercise.title,
            description: exercise.desc,
            type: exercise.type,
            bodyPart: exercise.bodyPart,
            equipment: exercise.equipment,
            level: exercise.level
        });

        await newExercise.save();
    } catch(err) {
        console.error(err);
    }
}

interface ExerciseType {
    title: string,
    desc: string,
    type: string,
    bodyPart: string,
    equipment: string,
    level: string
}
