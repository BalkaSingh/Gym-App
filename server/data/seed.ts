import * as fs from 'node:fs/promises';
import * as path from 'node:path';
import { parse } from 'csv-parse';

if (process.argv.length != 3) {
    console.error("Invalid number of arguments.");
    process.exit();
}

const filePath = process.argv[2];

(async () => {
    await parseExercises(filePath);
})();

async function parseExercises(path: string) {
    if (!await isValidCSV(path)) {
        console.error("Invalid CSV file.");
        process.exit();
    }

    console.log("Valid CSV!");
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
        await fs.access(path);
    } catch(e: any) {
        console.error(e.message);
        return false;
    }

    return true;
}

function isCSV(filePath: string) {
    return path.extname(filePath) === ".csv";
}
