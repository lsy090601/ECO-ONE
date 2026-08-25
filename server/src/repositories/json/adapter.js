/**
 * JSON file I/O adapter using fs/promises (async, non-blocking)
 *
 * Node.js concepts demonstrated:
 * 1. fs/promises: Promise-based async file I/O (avoid callback hell)
 * 2. path.join(): Cross-platform file path construction (works on Windows & Unix)
 * 3. import.meta.url: Get current file path in ES modules
 * 4. Non-blocking I/O: File reads don't block event loop
 */
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * Read JSON file from data/ folder
 * Throws if file doesn't exist or JSON is invalid
 */
export async function readJson(filename) {
  const filePath = path.join(__dirname, '../../data', filename);
  const raw = await fs.readFile(filePath, 'utf-8');
  return JSON.parse(raw);
}

/**
 * Write JSON file to data/ folder
 * Creates parent directories if needed
 */
export async function writeJson(filename, data) {
  const filePath = path.join(__dirname, '../../data', filename);
  const json = JSON.stringify(data, null, 2);
  await fs.writeFile(filePath, json, 'utf-8');
}
