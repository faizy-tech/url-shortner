// Load environment variables
require('dotenv').config();

const app = require('./app');
const { initializeDatabase, closeDatabase } = require('./config/database');
const logger = require('./config/logger');
const fs = require('fs');
const path = require('path');

// Configuration
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || 'localhost';

/**
 * Start the server
 */
async function startServer() {
  try {
    // Create logs directory if it doesn't exist
    const logsDir = path.join(__dirname, '..', 'logs');
    if (!fs.existsSync(logsDir)) {
      fs.mkdirSync(logsDir, { recursive: true });
      logger.info('Created logs directory');
    }

    // Initialize database
    await initializeDatabase();
    logger.info('Database connection established successfully');

    // Start HTTP server
    const server = app.listen(PORT, HOST, () => {
      logger.info(`🚀 URL Shortener Service started successfully!`);
      logger.info(`📍 Server running on http://${HOST}:${PORT}`);
      logger.info(`🌐 Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`📊 Base URL: ${process.env.BASE_URL || `http://${HOST}:${PORT}`}`);
      console.log('\n=================================');
      console.log('🔗 URL Shortener Service');
      console.log('=================================');
      console.log(`📍 Server: http://${HOST}:${PORT}`);
      console.log(`📚 API Docs: http://${HOST}:${PORT}/`);
      console.log(`❤️  Health Check: http://${HOST}:${PORT}/api/v1/health`);
      console.log('=================================\n');
    });

    // Graceful shutdown handling
    const gracefulShutdown = async (signal) => {
      logger.info(`Received ${signal}. Starting graceful shutdown...`);
      
      server.close(async (err) => {
        if (err) {
          logger.error('Error during server shutdown:', err);
          process.exit(1);
        }

        try {
          await closeDatabase();
          logger.info('Graceful shutdown completed');
          process.exit(0);
        } catch (error) {
          logger.error('Error during database shutdown:', error);
          process.exit(1);
        }
      });

      // Force close after 10 seconds
      setTimeout(() => {
        logger.error('Forced shutdown due to timeout');
        process.exit(1);
      }, 10000);
    };

    // Handle shutdown signals
    process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
    process.on('SIGINT', () => gracefulShutdown('SIGINT'));

    // Handle uncaught exceptions
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      gracefulShutdown('UNCAUGHT_EXCEPTION');
    });

    // Handle unhandled promise rejections
    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
      gracefulShutdown('UNHANDLED_REJECTION');
    });

  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
}

// Start the server
if (require.main === module) {
  startServer();
}

module.exports = { startServer };
