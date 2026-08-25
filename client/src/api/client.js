/**
 * API Client - Fetch wrapper for backend communication
 *
 * Key principles:
 * 1. Single source of truth for API base URL
 * 2. Consistent error handling
 * 3. No Gemini API key here (server-only responsibility)
 * 4. Handles request/response transformations
 */

const BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api';

/**
 * Generic fetch wrapper
 * Handles errors from unsuccessful responses or failed JSON parsing
 */
async function request(path, options = {}) {
  const url = `${BASE_URL}${path}`;

  try {
    const res = await fetch(url, {
      headers: { 'Content-Type': 'application/json' },
      ...options,
    });

    const json = await res.json();

    if (!res.ok || !json.success) {
      const message = json?.error?.message || 'Request failed';
      throw new Error(message);
    }

    return json.data;
  } catch (error) {
    throw new Error(error.message || 'Failed to communicate with server');
  }
}

export const api = {
  // Health check
  checkHealth: () => request('/health'),

  // Terms endpoints
  getRandomTerm: () => request('/terms/random'),
  getTermById: (id) => request(`/terms/${id}`),
  getAllTerms: () => request('/terms'),

  // Evaluation (Phase 4+)
  // evaluate: (termId, userAnswer) => request('/evaluate', { ... }),

  // Records (Phase 7+)
  // getRecords: () => request('/records'),
};
