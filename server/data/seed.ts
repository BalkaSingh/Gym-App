import * as fsPromise from 'node:fs/promises';
import * as fs from 'node:fs';
import * as path from 'node:path';
import mongoose from 'mongoose';
import { parse } from 'csv-parse';
import 'dotenv/config';
import Exercise from '../models/exercise';

if (process.argv.length != 3) {
    console.error("Invalid number of arguments.");
    process.exit();
}

const dbUrl = process.env.ATLAS_URI;
const filePath = process.argv[2];

(async () => {
    if (dbUrl === undefined) {
      console.error("Invalid connection string.");
      process.exit();
    }
  
    try {
      await mongoose.connect(dbUrl);
    } catch (error) {
      console.error(error);
      console.dir(error);
      process.exit();
    }
})();

(async () => {
    await deleteExercises();
    await parseExercises(filePath);
})();

async function deleteExercises() {
    console.log("Deleting exercises...");

    const query = await Exercise.deleteMany();
    console.log(`Deleted ${query.deletedCount} exercises.\n`);
}

async function parseExercises(path: string) {
    if (!await isValidCSV(path)) {
        console.error("Invalid CSV file.");
        process.exit();
    }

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

async function isValidCSV(path: string) {
    const validPath = await isPathValid(path);
    const isCSVFile = isCSV(path);

    if (validPath && isCSVFile) {
        return true;
    }

    return false;
}

async function isPathValid(path: string) {
    try {
        await fsPromise.access(path);
    } catch(e) {
        console.error((e as Error).message);
        return false;
    }

    return true;
}

function isCSV(filePath: string) {
    return path.extname(filePath) === ".csv";
}

interface ExerciseType {
    title: string,
    desc: string,
    type: string,
    bodyPart: string,
    equipment: string,
    level: string
}
