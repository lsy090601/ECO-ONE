/**
 * Terms controller - Handles HTTP request/response for term operations
 * Business logic is delegated to services/repositories
 *
 * Node.js concepts:
 * 1. Request object (req): Contains method, query params, body, headers, etc.
 * 2. Response object (res): Methods like .json(), .status() to send HTTP responses
 * 3. Separation of concerns: Controller only handles HTTP, not business logic
 * 4. Error throwing: Exceptions are caught by asyncWrap and sent to errorHandler
 */
import * as termRepository from '../repositories/termRepository.js';

export async function getRandomTerm(req, res) {
  const term = await termRepository.findRandom();

  res.json({
    success: true,
    data: {
      id: term.id,
      term: term.term,
      category: term.category,
      difficulty: term.difficulty,
    },
  });
}

export async function getTermById(req, res) {
  const { id } = req.params;

  if (!id || typeof id !== 'string') {
    const err = new Error('Invalid term ID');
    err.code = 'INVALID_REQUEST';
    throw err;
  }

  const term = await termRepository.findById(id);

  res.json({
    success: true,
    data: {
      id: term.id,
      term: term.term,
      definition: term.definition,
      category: term.category,
      difficulty: term.difficulty,
      coreKeywords: term.coreKeywords,
    },
  });
}

export async function getAllTerms(req, res) {
  const terms = await termRepository.findAll();

  res.json({
    success: true,
    data: terms.map(t => ({
      id: t.id,
      term: t.term,
      category: t.category,
      difficulty: t.difficulty,
    })),
  });
}
