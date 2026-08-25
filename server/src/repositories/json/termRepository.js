/**
 * Term repository - JSON implementation
 * This file will be swappable with mysql/termRepository.js when USE_MYSQL=true
 *
 * Node.js concepts:
 * 1. Repository Pattern: Abstracts data access so business logic doesn't know about storage
 * 2. Async/await: Clean syntax for working with Promises from fs/promises
 * 3. Error handling: Let caller (controller) handle exceptions
 */
import { readJson } from './adapter.js';

/**
 * Get a random term from terms.json
 * Demonstrates: Array methods, Math.random() usage
 */
export async function findRandom() {
  const terms = await readJson('terms.json');
  if (!terms || terms.length === 0) {
    const err = new Error('No terms available');
    err.code = 'TERM_NOT_FOUND';
    throw err;
  }
  const randomIndex = Math.floor(Math.random() * terms.length);
  return terms[randomIndex];
}

/**
 * Get a specific term by ID
 */
export async function findById(id) {
  const terms = await readJson('terms.json');
  const term = terms.find(t => t.id === id);
  if (!term) {
    const err = new Error(`Term with ID "${id}" not found`);
    err.code = 'TERM_NOT_FOUND';
    throw err;
  }
  return term;
}

/**
 * Get all terms
 */
export async function findAll() {
  return readJson('terms.json');
}
