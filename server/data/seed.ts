import * as fsPromise from 'node:fs/promises';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { parse } from 'csv-parse';
import Exercise from '../models/exercise';

if (process.argv.length != 3) {
    console.error("Invalid number of arguments.");
    process.exit();
}

type ExerciseType = {
    title: string,
    desc: string,
    type: string,
    bodyPart: string,
    equipment: string,
    level: string
}

const filePath = process.argv[2];

(async () => {
    const exercises = await parseExercises(filePath);
    console.log("Adding to database...");

    try {
        for (const e of exercises) {
            const newExercise = new Exercise({
                title: e.title,
                description: e.desc,
                type: e.type,
                bodyPart: e.bodyPart,
                equipment: e.equipment,
                level: e.level
            });
    
            await newExercise.save();
        }
    } catch(err) {
        console.error(err);
    }

    console.log(`${exercises.length} rows added to database.`);
})();

async function parseExercises(path: string): Promise<Array<ExerciseType>> {
    if (!await isValidCSV(path)) {
        console.error("Invalid CSV file.");
        process.exit();
    }

    const headers = ["id", "title", "desc", "type", "bodyPart", "equipment", "level", null, null];
    const contents = await fsPromise.readFile(path, { encoding: 'utf8' });
    
    parse(contents, {
        delimiter: ',',
        fromLine: 2,
        toLine: 5,
        columns: headers
    }, (error, data) => {
        if (error) {
            console.error(error);
            return;
        }

        return data;
    })

    return []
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
    } catch(e: any) {
        console.error(e.message);
        return false;
    }

    return true;
}

function isCSV(filePath: string) {
    return path.extname(filePath) === ".csv";
}
