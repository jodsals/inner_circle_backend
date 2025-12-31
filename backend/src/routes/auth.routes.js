const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const { admin } = require('../config/firebase.config');
const jwtConfig = require('../config/jwt.config');

/**
 * Exchange Firebase ID token for backend JWT token
 * POST /auth/token
 * Body: { firebaseIdToken: string }
 */
router.post('/token', async (req, res, next) => {
  try {
    const { firebaseIdToken } = req.body;

    if (!firebaseIdToken) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_TOKEN',
          message: 'Firebase ID token is required',
        },
      });
    }

    // Verify Firebase ID token
    let decodedToken;
    try {
      decodedToken = await admin.auth().verifyIdToken(firebaseIdToken);
    } catch (error) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'INVALID_FIREBASE_TOKEN',
          message: 'Firebase ID token is invalid or expired',
        },
      });
    }

    // Generate backend JWT token
    const payload = {
      userId: decodedToken.uid,
      email: decodedToken.email || '',
    };

    const backendToken = jwt.sign(payload, jwtConfig.secret, {
      expiresIn: jwtConfig.expiresIn,
      issuer: jwtConfig.issuer,
      audience: jwtConfig.audience,
    });

    res.json({
      success: true,
      token: backendToken,
      expiresIn: jwtConfig.expiresIn,
    });
  } catch (error) {
    error.code = 'TOKEN_EXCHANGE_FAILED';
    next(error);
  }
});

module.exports = router;
