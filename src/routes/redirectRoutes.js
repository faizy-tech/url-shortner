const express = require('express');
const urlController = require('../controllers/urlController');

const router = express.Router();

/**
 * GET /:shortcode
 * Redirect to the original URL
 */
router.get('/:shortcode', (req, res) => {
  urlController.redirectToUrl(req, res);
});

module.exports = router;
