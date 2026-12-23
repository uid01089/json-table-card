import { copyFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptsDirectory = dirname(fileURLToPath(import.meta.url));
const projectDirectory = resolve(scriptsDirectory, "..");
const source = resolve(projectDirectory, "dist/json-table-card.js");
const destination = resolve(projectDirectory, "json-table-card.js");

await mkdir(dirname(destination), { recursive: true });
await copyFile(source, destination);

console.log("Created json-table-card.js");
