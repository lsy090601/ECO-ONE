/**
 * Server entry point - Starts the HTTP server
 *
 * Node.js concepts:
 * 1. Event loop: app.listen() registers the server to listen for incoming connections
 * 2. Port binding: Server listens on a specific port (default 4000)
 * 3. Process start: This is where the Node process begins executing
 * 4. Graceful startup: Log when server is ready
 * 5. import.meta.url: ES module way to get current file path
 */
import './config/env.js';
import app from './app.js';
import env from './config/env.js';

const PORT = env.PORT;

const server = app.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════╗
║          ECO:ONE Server Started        ║
╠════════════════════════════════════════╣
║ URL: http://localhost:${PORT}
║ Environment: ${env.NODE_ENV}
║ Database: ${env.USE_MYSQL ? 'MySQL' : 'JSON (MVP)'}
╚════════════════════════════════════════╝
  `);
});

// Handle graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, closing server...');
  server.close(() => {
    console.log('Server closed');
    process.exit(0);
  });
});
