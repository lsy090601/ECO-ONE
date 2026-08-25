/**
 * Term Repository - Export point (switches between JSON and MySQL)
 *
 * Node.js concepts:
 * 1. Dynamic imports: Load different implementations based on config
 * 2. Environment-driven behavior: Allows swapping storage without code changes
 * 3. ES6 re-exports: Cleanly expose repository methods to controllers
 *
 * This is the SWAP POINT for future MySQL integration
 * When USE_MYSQL=true, simply create mysql/termRepository.js with same function signatures
 * and change the import below - no controller/service code changes needed!
 */
import env from '../config/env.js';
import * as jsonRepo from './json/termRepository.js';

// In Phase 9, replace this with:
// import * as repo from env.USE_MYSQL
//   ? './mysql/termRepository.js'
//   : './json/termRepository.js';
// export const { findRandom, findById, findAll } = repo;

export const { findRandom, findById, findAll } = jsonRepo;
