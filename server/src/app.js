/**
 * Express application setup
 *
 * Node.js concepts:
 * 1. Middleware pipeline: Requests flow through middleware in order
 * 2. app.use(): Register global middleware
 * 3. app.use(path, router): Mount routers at paths
 * 4. Error handler registration: MUST be last (Express identifies by param count)
 * 5. Request flow: cors → json parser → routes → 404 handler → error handler
 */
import express from 'express';
import cors from 'cors';
import env from './config/env.js';
import errorHandler from './middlewares/errorHandler.js';
import healthRoutes from './routes/health.routes.js';
import termsRoutes from './routes/terms.routes.js';

const app = express();

// Middleware pipeline (order matters!)
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

// Routes (more specific paths should come before general ones)
app.use('/api/health', healthRoutes);
app.use('/api/terms', termsRoutes);

// 404 handler (catches routes that don't match)
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
    },
  });
});

// Error handler (MUST be last with 4 parameters)
app.use(errorHandler);

export default app;
