const express = require('express');
const router = express.Router();

/**
 * Health check endpoint
 * GET /health
 * No authentication required
 */
router.get('/', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    service: 'innercircle-s3-proxy',
    version: '1.0.0',
  });
});

module.exports = router;
