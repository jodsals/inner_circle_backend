const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth.middleware');
const { upload } = require('../middleware/upload.middleware');
const s3Service = require('../services/s3.service');
const firestoreService = require('../services/firestore.service');

/**
 * Upload a file to S3
 * POST /s3/upload
 * Requires: JWT token, multipart/form-data
 * Body: folder, fileName, file, contentType
 */
router.post('/upload', verifyToken, upload.single('file'), async (req, res, next) => {
  try {
    const { folder, fileName, contentType } = req.body;
    const file = req.file;

    // Validation
    if (!folder || !fileName || !file || !contentType) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_PARAMETERS',
          message: 'Missing required parameters: folder, fileName, file, contentType',
        },
      });
    }

    // Upload to S3
    const s3Path = await s3Service.uploadFile(
      folder,
      fileName,
      file.buffer,
      contentType
    );

    res.json({
      success: true,
      s3Path,
      fileName,
    });
  } catch (error) {
    error.code = 'S3_UPLOAD_FAILED';
    next(error);
  }
});

/**
 * Get presigned URL for a file
 * GET /s3/presigned-url
 * Requires: JWT token
 * Query params: folder, fileName, expiryInSeconds (optional)
 */
router.get('/presigned-url', verifyToken, async (req, res, next) => {
  try {
    const { folder, fileName, expiryInSeconds } = req.query;

    // Validation
    if (!folder || !fileName) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_PARAMETERS',
          message: 'Missing required parameters: folder, fileName',
        },
      });
    }

    const expiry = expiryInSeconds ? parseInt(expiryInSeconds) : 3600;

    const url = await s3Service.getPresignedUrl(folder, fileName, expiry);

    res.json({
      success: true,
      url,
      expiresIn: expiry,
    });
  } catch (error) {
    error.code = 'PRESIGNED_URL_FAILED';
    next(error);
  }
});

/**
 * Get presigned URL from S3 path
 * POST /s3/presigned-url-from-path
 * Requires: JWT token
 * Body: s3Path, expiryInSeconds (optional)
 */
router.post('/presigned-url-from-path', verifyToken, async (req, res, next) => {
  try {
    const { s3Path, expiryInSeconds } = req.body;

    // Validation
    if (!s3Path) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_PARAMETERS',
          message: 'Missing required parameter: s3Path',
        },
      });
    }

    const expiry = expiryInSeconds || 3600;

    const url = await s3Service.getPresignedUrlFromPath(s3Path, expiry);

    res.json({
      success: true,
      url,
      expiresIn: expiry,
    });
  } catch (error) {
    error.code = 'PRESIGNED_URL_FAILED';
    next(error);
  }
});

/**
 * Delete a file from S3
 * DELETE /s3/document
 * Requires: JWT token
 * Body: folder, fileName
 */
router.delete('/document', verifyToken, async (req, res, next) => {
  try {
    const { folder, fileName } = req.body;

    // Validation
    if (!folder || !fileName) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_PARAMETERS',
          message: 'Missing required parameters: folder, fileName',
        },
      });
    }

    await s3Service.deleteFile(folder, fileName);

    res.json({
      success: true,
      message: 'File deleted successfully',
    });
  } catch (error) {
    error.code = 'S3_DELETE_FAILED';
    next(error);
  }
});

/**
 * Check if a file exists in S3
 * GET /s3/exists
 * Requires: JWT token
 * Query params: folder, fileName
 */
router.get('/exists', verifyToken, async (req, res, next) => {
  try {
    const { folder, fileName } = req.query;

    // Validation
    if (!folder || !fileName) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_PARAMETERS',
          message: 'Missing required parameters: folder, fileName',
        },
      });
    }

    const exists = await s3Service.fileExists(folder, fileName);

    res.json({
      exists,
    });
  } catch (error) {
    error.code = 'S3_EXISTS_CHECK_FAILED';
    next(error);
  }
});

/**
 * Submit expert verification request
 * POST /s3/expert-verification/submit
 * Requires: JWT token
 * Body: userId, userName, userEmail, userPhotoUrl, expertiseDescription, documentUrls
 */
router.post('/expert-verification/submit', verifyToken, async (req, res, next) => {
  try {
    const {
      userId,
      userName,
      userEmail,
      userPhotoUrl,
      expertiseDescription,
      documentUrls,
    } = req.body;

    // Validation
    if (!userId || !userName || !userEmail || !expertiseDescription || !documentUrls) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'MISSING_PARAMETERS',
          message: 'Missing required parameters',
        },
      });
    }

    const requestId = await firestoreService.submitVerificationRequest({
      userId,
      userName,
      userEmail,
      userPhotoUrl,
      expertiseDescription,
      documentUrls,
    });

    res.json({
      success: true,
      requestId,
    });
  } catch (error) {
    error.code = 'FIRESTORE_ERROR';
    next(error);
  }
});

module.exports = router;
