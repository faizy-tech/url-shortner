const express = require('express');
const urlController = require('../controllers/urlController');

const router = express.Router();

// API Routes for URL shortening

/**
 * POST /api/v1/shorten
 * Create a new shortened URL
 * Body: { longUrl, validity?, shortcode? }
 */
router.post('/shorten', (req, res) => {
  urlController.createShortUrl(req, res);
});

/**
 * GET /api/v1/stats/:shortcode
 * Get statistics for a shortened URL
 */
router.get('/stats/:shortcode', (req, res) => {
  urlController.getUrlStats(req, res);
});

/**
 * DELETE /api/v1/deactivate/:shortcode
 * Deactivate a shortened URL
 */
router.delete('/deactivate/:shortcode', (req, res) => {
  urlController.deactivateUrl(req, res);
});

/**
 * GET /api/v1/health
 * Health check endpoint
 */
router.get('/health', (req, res) => {
  urlController.healthCheck(req, res);
});

module.exports = router;
