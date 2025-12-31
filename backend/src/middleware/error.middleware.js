/**
 * Global error handling middleware
 * Must be registered after all routes
 */
const errorHandler = (err, req, res, next) => {
  console.error('Error occurred:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.path,
    method: req.method,
  });

  // Default error response
  const errorResponse = {
    success: false,
    error: {
      code: err.code || 'INTERNAL_ERROR',
      message: err.message || 'An internal error occurred',
    },
  };

  // Handle specific error types
  if (err.name === 'MulterError') {
    // Multer file upload errors
    if (err.code === 'LIMIT_FILE_SIZE') {
      errorResponse.error.code = 'FILE_TOO_LARGE';
      errorResponse.error.message = `File size exceeds the maximum allowed size of ${process.env.MAX_FILE_SIZE || '10MB'}`;
      return res.status(400).json(errorResponse);
    }
    errorResponse.error.code = 'FILE_UPLOAD_ERROR';
    errorResponse.error.message = 'File upload failed';
    return res.status(400).json(errorResponse);
  }

  // AWS S3 errors
  if (err.name === 'S3ServiceException') {
    errorResponse.error.code = 'S3_ERROR';
    errorResponse.error.message = 'S3 operation failed';
    return res.status(500).json(errorResponse);
  }

  // Validation errors
  if (err.name === 'ValidationError') {
    errorResponse.error.code = 'VALIDATION_ERROR';
    return res.status(400).json(errorResponse);
  }

  // Default 500 error
  const statusCode = err.statusCode || 500;
  res.status(statusCode).json(errorResponse);
};

/**
 * 404 Not Found handler
 */
const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`,
    },
  });
};

module.exports = {
  errorHandler,
  notFoundHandler,
};
