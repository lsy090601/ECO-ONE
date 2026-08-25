/**
 * Health routes
 *
 * Node.js concepts:
 * 1. Express Router: Modular routing (each feature has its own router)
 * 2. Router.get/post/etc: HTTP method mapping
 * 3. Route parameters: Captured from URL path
 * 4. Middleware chaining: asyncWrap() wraps controller to catch exceptions
 */
import express from 'express';
import asyncWrap from '../middlewares/asyncWrap.js';
import * as controller from '../controllers/health.controller.js';

const router = express.Router();

router.get('/', asyncWrap(controller.checkHealth));

export default router;
