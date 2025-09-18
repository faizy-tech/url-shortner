const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const logger = require('./logger');
const path = require('path');

let db;

/**
 * Initialize SQLite database connection and create tables
 */
async function initializeDatabase() {
  try {
    const dbPath = process.env.DB_PATH || './database.sqlite';
    
    // Open database connection
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database
    });

    // Enable foreign keys
    await db.exec('PRAGMA foreign_keys = ON;');

    // Create tables if they don't exist
    await db.exec(`
      CREATE TABLE IF NOT EXISTS urls (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        long_url TEXT NOT NULL,
        short_code TEXT NOT NULL UNIQUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        expires_at DATETIME NOT NULL,
        total_clicks INTEGER DEFAULT 0,
        is_active BOOLEAN DEFAULT 1,
        created_by TEXT DEFAULT 'anonymous'
      );

      CREATE TABLE IF NOT EXISTS clicks (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        url_id INTEGER NOT NULL,
        clicked_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        ip_address TEXT,
        user_agent TEXT,
        referer TEXT,
        FOREIGN KEY (url_id) REFERENCES urls(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_urls_short_code ON urls(short_code);
      CREATE INDEX IF NOT EXISTS idx_urls_expires_at ON urls(expires_at);
      CREATE INDEX IF NOT EXISTS idx_clicks_url_id ON clicks(url_id);
      CREATE INDEX IF NOT EXISTS idx_clicks_clicked_at ON clicks(clicked_at);
    `);

    logger.info('Database initialized successfully with all tables and indexes created');
    return db;
  } catch (error) {
    logger.error('Failed to initialize database:', error);
    throw error;
  }
}

/**
 * Get database instance
 */
function getDatabase() {
  if (!db) {
    throw new Error('Database not initialized. Call initializeDatabase() first.');
  }
  return db;
}

/**
 * Close database connection
 */
async function closeDatabase() {
  if (db) {
    await db.close();
    logger.info('Database connection closed');
  }
}

module.exports = {
  initializeDatabase,
  getDatabase,
  closeDatabase
};
