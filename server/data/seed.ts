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

    const headers = ["id", "title", "desc", "type", "bodyPart", "equipment", "level", null, null];
    const contents = await fs.readFile(path, { encoding: 'utf8' });
    
    parse(contents, {
        delimiter: ',',
        fromLine: 2,
        columns: headers
    }, (error, data) => {
        if (error) {
            console.error(error);
            return;
        }

        return data;
    })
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
