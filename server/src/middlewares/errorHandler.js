/**
 * Central error handler middleware (4 parameters = error middleware signature)
 * This MUST be registered last in app.js
 * Express identifies error handlers by having exactly 4 parameters (err, req, res, next)
 */
export default function errorHandler(err, req, res, next) {
  console.error('[ERROR]', err.message);

  const statusMap = {
    INVALID_REQUEST: 400,
    NOT_FOUND: 404,
    TERM_NOT_FOUND: 404,
    INTERNAL_ERROR: 500,
  };

  const status = statusMap[err.code] || 500;
  const code = err.code || 'INTERNAL_ERROR';

  res.status(status).json({
    success: false,
    error: {
      code,
      message: err.message || 'An internal server error occurred',
    },
  });
}
