const urlService = require('../services/urlService');
const logger = require('../config/logger');

class UrlController {
  /**
   * Create a new short URL
   */
  async createShortUrl(req, res) {
    try {
      const { longUrl, validity, shortcode } = req.body;

      // Validate required fields
      if (!longUrl) {
        return res.status(400).json({
          success: false,
          error: 'Long URL is required',
          code: 'MISSING_LONG_URL'
        });
      }

      // Extract creator info (could be from auth middleware in future)
      const createdBy = req.user?.id || 'anonymous';

      // Create short URL
      const result = await urlService.createShortUrl({
        longUrl,
        validity,
        shortcode,
        createdBy
      });

      logger.info(`Short URL created successfully: ${result.shortcode}`);

      return res.status(201).json({
        success: true,
        data: result,
        message: 'Short URL created successfully'
      });

    } catch (error) {
      logger.error('Error in createShortUrl controller:', error);

      // Handle specific error types
      if (error.message.includes('Invalid URL')) {
        return res.status(400).json({
          success: false,
          error: error.message,
          code: 'INVALID_URL'
        });
      }

      if (error.message.includes('already taken')) {
        return res.status(409).json({
          success: false,
          error: error.message,
          code: 'SHORTCODE_TAKEN'
        });
      }

      if (error.message.includes('shortcode can only contain')) {
        return res.status(400).json({
          success: false,
          error: error.message,
          code: 'INVALID_SHORTCODE_FORMAT'
        });
      }

      return res.status(500).json({
        success: false,
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      });
    }
  }

  /**
   * Get URL statistics
   */
  async getUrlStats(req, res) {
    try {
      const { shortcode } = req.params;

      if (!shortcode) {
        return res.status(400).json({
          success: false,
          error: 'Shortcode is required',
          code: 'MISSING_SHORTCODE'
        });
      }

      const stats = await urlService.getUrlStats(shortcode);

      if (!stats) {
        return res.status(404).json({
          success: false,
          error: 'Short URL not found',
          code: 'URL_NOT_FOUND'
        });
      }

      return res.status(200).json({
        success: true,
        data: stats,
        message: 'Statistics retrieved successfully'
      });

    } catch (error) {
      logger.error('Error in getUrlStats controller:', error);

      return res.status(500).json({
        success: false,
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      });
    }
  }

  /**
   * Redirect to original URL
   */
  async redirectToUrl(req, res) {
    try {
      const { shortcode } = req.params;

      if (!shortcode) {
        return res.status(400).send('Invalid shortcode');
      }

      // Prepare click tracking data
      const clickData = {
        ipAddress: req.ip || req.connection.remoteAddress,
        userAgent: req.get('User-Agent'),
        referer: req.get('Referer')
      };

      // Get original URL and log click
      const originalUrl = await urlService.getUrlAndLogClick(shortcode, clickData);

      if (!originalUrl) {
        return res.status(404).send(`
          <html>
            <head><title>URL Not Found</title></head>
            <body style="font-family: Arial, sans-serif; text-align: center; margin-top: 100px;">
              <h1>404 - URL Not Found</h1>
              <p>The short URL you're looking for doesn't exist or has expired.</p>
              <p><a href="/">Go to Homepage</a></p>
            </body>
          </html>
        `);
      }

      logger.info(`Redirecting shortcode ${shortcode} to ${originalUrl}`);

      // Perform redirect
      return res.redirect(302, originalUrl);

    } catch (error) {
      logger.error('Error in redirectToUrl controller:', error);

      return res.status(500).send(`
        <html>
          <head><title>Server Error</title></head>
          <body style="font-family: Arial, sans-serif; text-align: center; margin-top: 100px;">
            <h1>500 - Server Error</h1>
            <p>Something went wrong. Please try again later.</p>
            <p><a href="/">Go to Homepage</a></p>
          </body>
        </html>
      `);
    }
  }

  /**
   * Deactivate a URL
   */
  async deactivateUrl(req, res) {
    try {
      const { shortcode } = req.params;

      if (!shortcode) {
        return res.status(400).json({
          success: false,
          error: 'Shortcode is required',
          code: 'MISSING_SHORTCODE'
        });
      }

      const success = await urlService.deactivateUrl(shortcode);

      if (!success) {
        return res.status(404).json({
          success: false,
          error: 'Short URL not found',
          code: 'URL_NOT_FOUND'
        });
      }

      return res.status(200).json({
        success: true,
        message: 'URL deactivated successfully'
      });

    } catch (error) {
      logger.error('Error in deactivateUrl controller:', error);

      return res.status(500).json({
        success: false,
        error: 'Internal server error',
        code: 'INTERNAL_ERROR'
      });
    }
  }

  /**
   * Health check endpoint
   */
  async healthCheck(req, res) {
    return res.status(200).json({
      success: true,
      message: 'URL Shortener Service is running!',
      timestamp: new Date().toISOString(),
      version: '1.0.0'
    });
  }
}

module.exports = new UrlController();
