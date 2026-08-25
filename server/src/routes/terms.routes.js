import express from 'express';
import asyncWrap from '../middlewares/asyncWrap.js';
import * as controller from '../controllers/terms.controller.js';

const router = express.Router();

router.get('/random', asyncWrap(controller.getRandomTerm));
router.get('/:id', asyncWrap(controller.getTermById));
router.get('/', asyncWrap(controller.getAllTerms));

export default router;
