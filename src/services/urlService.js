const { nanoid } = require('nanoid');
const validUrl = require('valid-url');
const { getDatabase } = require('../config/database');
const logger = require('../config/logger');

class UrlService {
  constructor() {
    this.baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    this.defaultValidityMinutes = parseInt(process.env.DEFAULT_VALIDITY_MINUTES) || 1440; // 24 hours
    this.shortcodeLength = parseInt(process.env.SHORTCODE_LENGTH) || 7;
  }

  /**
   * Create a new shortened URL
   * @param {Object} params - Parameters for URL creation
   * @param {string} params.longUrl - The original URL to shorten
   * @param {number} params.validity - Validity in minutes (optional)
   * @param {string} params.shortcode - Custom shortcode (optional)
   * @param {string} params.createdBy - Creator identifier (optional)
   */
  async createShortUrl({ longUrl, validity, shortcode: customShortcode, createdBy = 'anonymous' }) {
    // Validate the long URL
    if (!validUrl.isUri(longUrl)) {
      throw new Error('Invalid URL provided. Please enter a valid HTTP/HTTPS URL.');
    }

    const db = getDatabase();
    let shortcode = customShortcode;

    // Handle custom shortcode
    if (customShortcode) {
      // Validate custom shortcode format
      if (!/^[a-zA-Z0-9_-]+$/.test(customShortcode)) {
        throw new Error('Custom shortcode can only contain letters, numbers, hyphens, and underscores.');
      }

      // Check if custom shortcode already exists
      const existingUrl = await db.get(
        'SELECT short_code FROM urls WHERE short_code = ? AND is_active = 1',
        [customShortcode]
      );

      if (existingUrl) {
        throw new Error(`Custom shortcode '${customShortcode}' is already taken. Please choose another one.`);
      }
    } else {
      // Generate unique shortcode
      shortcode = await this.generateUniqueShortcode();
    }

    // Calculate expiration time
    const validityMinutes = validity || this.defaultValidityMinutes;
    const expiresAt = new Date(Date.now() + validityMinutes * 60 * 1000);

    try {
      // Insert new URL record
      const result = await db.run(`
        INSERT INTO urls (long_url, short_code, expires_at, created_by)
        VALUES (?, ?, ?, ?)
      `, [longUrl, shortcode, expiresAt.toISOString(), createdBy]);

      logger.info(`Created short URL: ${shortcode} for ${longUrl}`);

      return {
        id: result.lastID,
        shortUrl: `${this.baseUrl}/${shortcode}`,
        shortcode: shortcode,
        longUrl: longUrl,
        expiresAt: expiresAt.toISOString(),
        createdAt: new Date().toISOString()
      };
    } catch (error) {
      logger.error('Failed to create short URL:', error);
      throw new Error('Failed to create short URL. Please try again.');
    }
  }

  /**
   * Get original URL by shortcode and log the click
   * @param {string} shortcode - The shortcode to resolve
   * @param {Object} clickData - Click tracking data
   */
  async getUrlAndLogClick(shortcode, clickData = {}) {
    const db = getDatabase();

    try {
      // Get URL record
      const urlRecord = await db.get(`
        SELECT * FROM urls 
        WHERE short_code = ? AND is_active = 1
      `, [shortcode]);

      if (!urlRecord) {
        return null;
      }

      // Check if URL has expired
      if (new Date() > new Date(urlRecord.expires_at)) {
        logger.info(`Attempted to access expired shortcode: ${shortcode}`);
        return null;
      }

      // Log the click and increment counter in a transaction
      await db.run('BEGIN TRANSACTION');

      try {
        // Insert click record
        await db.run(`
          INSERT INTO clicks (url_id, ip_address, user_agent, referer)
          VALUES (?, ?, ?, ?)
        `, [
          urlRecord.id,
          clickData.ipAddress || null,
          clickData.userAgent || null,
          clickData.referer || null
        ]);

        // Update click count
        await db.run(`
          UPDATE urls SET total_clicks = total_clicks + 1
          WHERE id = ?
        `, [urlRecord.id]);

        await db.run('COMMIT');

        logger.info(`Click logged for shortcode: ${shortcode}`);
        return urlRecord.long_url;

      } catch (error) {
        await db.run('ROLLBACK');
        throw error;
      }

    } catch (error) {
      logger.error(`Failed to resolve shortcode ${shortcode}:`, error);
      throw error;
    }
  }

  /**
   * Get URL statistics
   * @param {string} shortcode - The shortcode to get stats for
   */
  async getUrlStats(shortcode) {
    const db = getDatabase();

    try {
      // Get URL record
      const urlRecord = await db.get(`
        SELECT * FROM urls 
        WHERE short_code = ? AND is_active = 1
      `, [shortcode]);

      if (!urlRecord) {
        return null;
      }

      // Get click details
      const clicks = await db.all(`
        SELECT clicked_at, ip_address, user_agent, referer
        FROM clicks 
        WHERE url_id = ?
        ORDER BY clicked_at DESC
        LIMIT 100
      `, [urlRecord.id]);

      // Get daily click stats for the last 30 days
      const dailyStats = await db.all(`
        SELECT 
          DATE(clicked_at) as date,
          COUNT(*) as clicks
        FROM clicks 
        WHERE url_id = ? 
          AND clicked_at >= datetime('now', '-30 days')
        GROUP BY DATE(clicked_at)
        ORDER BY date DESC
      `, [urlRecord.id]);

      return {
        shortcode: urlRecord.short_code,
        longUrl: urlRecord.long_url,
        shortUrl: `${this.baseUrl}/${urlRecord.short_code}`,
        createdAt: urlRecord.created_at,
        expiresAt: urlRecord.expires_at,
        totalClicks: urlRecord.total_clicks,
        isActive: urlRecord.is_active === 1,
        lastClickedAt: clicks.length > 0 ? clicks[0].clicked_at : null,
        recentClicks: clicks.slice(0, 10), // Last 10 clicks
        dailyClickStats: dailyStats
      };

    } catch (error) {
      logger.error(`Failed to get stats for shortcode ${shortcode}:`, error);
      throw error;
    }
  }

  /**
   * Generate a unique shortcode
   */
  async generateUniqueShortcode() {
    const db = getDatabase();
    let attempts = 0;
    const maxAttempts = 10;

    while (attempts < maxAttempts) {
      const shortcode = nanoid(this.shortcodeLength);
      
      // Check if shortcode already exists
      const existing = await db.get(
        'SELECT short_code FROM urls WHERE short_code = ?',
        [shortcode]
      );

      if (!existing) {
        return shortcode;
      }

      attempts++;
    }

    throw new Error('Failed to generate unique shortcode. Please try again.');
  }

  /**
   * Deactivate a URL (soft delete)
   * @param {string} shortcode - The shortcode to deactivate
   */
  async deactivateUrl(shortcode) {
    const db = getDatabase();

    try {
      const result = await db.run(`
        UPDATE urls SET is_active = 0
        WHERE short_code = ? AND is_active = 1
      `, [shortcode]);

      if (result.changes === 0) {
        return false;
      }

      logger.info(`Deactivated shortcode: ${shortcode}`);
      return true;

    } catch (error) {
      logger.error(`Failed to deactivate shortcode ${shortcode}:`, error);
      throw error;
    }
  }
}

module.exports = new UrlService();
