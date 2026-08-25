/**
 * Wrapper to catch exceptions in async controller functions
 * Without this, unhandled promise rejections would crash the server
 *
 * Node.js concept: Promise rejection handling
 * If an async function throws or rejects, we must call next(err) to pass it to error middleware
 *
 * Usage: asyncWrap(async (req, res) => { ... })
 */
export default function asyncWrap(fn) {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}
