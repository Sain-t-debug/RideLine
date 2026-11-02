/**
 * Server Entrypoint
 * Connects to the database and starts listening on the configured PORT.
 */

const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

// Load environment variables reliably from backend root
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const app = require('./app');
const { connectDB } = require('./config/db');

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();
    const server = app.listen(PORT, () => {
      console.log(`[Rideline Backend] Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
    });

    // Graceful shutdown for cloud deployments (SIGTERM / SIGINT)
    const shutdown = async (signal) => {
      console.log(`[Rideline Backend] Received ${signal}. Shutting down gracefully...`);
      server.close(async () => {
        try {
          await mongoose.connection.close(false);
          console.log('[Rideline Backend] Database connection closed.');
          process.exit(0);
        } catch (err) {
          console.error('[Rideline Backend] Error during database closure:', err);
          process.exit(1);
        }
      });
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
  } catch (err) {
    console.error('[Rideline Backend] Fatal server startup error:', err.message);
    process.exit(1);
  }
};

startServer();
