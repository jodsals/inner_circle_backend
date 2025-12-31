const {
  PutObjectCommand,
  DeleteObjectCommand,
  HeadObjectCommand,
  GetObjectCommand,
} = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { s3Client, bucketName } = require('../config/aws.config');

/**
 * Upload a file to S3
 * @param {string} folder - Folder path in S3
 * @param {string} fileName - File name
 * @param {Buffer} fileBuffer - File content as buffer
 * @param {string} contentType - MIME type
 * @returns {Promise<string>} S3 path (s3://bucket/folder/file)
 */
async function uploadFile(folder, fileName, fileBuffer, contentType) {
  try {
    const objectKey = `${folder}/${fileName}`;

    const command = new PutObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
      Body: fileBuffer,
      ContentType: contentType,
    });

    await s3Client.send(command);

    // Return S3 path (not public URL for security)
    return `s3://${bucketName}/${objectKey}`;
  } catch (error) {
    console.error('S3 upload error:', error);
    throw new Error(`Failed to upload file to S3: ${error.message}`);
  }
}

/**
 * Delete a file from S3
 * @param {string} folder - Folder path in S3
 * @param {string} fileName - File name
 */
async function deleteFile(folder, fileName) {
  try {
    const objectKey = `${folder}/${fileName}`;

    const command = new DeleteObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
    });

    await s3Client.send(command);
  } catch (error) {
    console.error('S3 delete error:', error);
    throw new Error(`Failed to delete file from S3: ${error.message}`);
  }
}

/**
 * Get a presigned URL for temporary file access
 * @param {string} folder - Folder path in S3
 * @param {string} fileName - File name
 * @param {number} expiryInSeconds - URL expiry time (default: 3600 = 1 hour)
 * @returns {Promise<string>} Presigned URL
 */
async function getPresignedUrl(folder, fileName, expiryInSeconds = 3600) {
  try {
    const objectKey = `${folder}/${fileName}`;

    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
    });

    const url = await getSignedUrl(s3Client, command, {
      expiresIn: expiryInSeconds,
    });

    return url;
  } catch (error) {
    console.error('Presigned URL generation error:', error);
    throw new Error(`Failed to generate presigned URL: ${error.message}`);
  }
}

/**
 * Get a presigned URL from an S3 path (s3://bucket/path)
 * @param {string} s3Path - S3 path (s3://bucket/folder/file) or HTTPS URL
 * @param {number} expiryInSeconds - URL expiry time (default: 3600 = 1 hour)
 * @returns {Promise<string>} Presigned URL
 */
async function getPresignedUrlFromPath(s3Path, expiryInSeconds = 3600) {
  try {
    const uri = new URL(s3Path);
    let objectKey;

    if (uri.protocol === 's3:') {
      // S3 format: s3://bucket/folder/file.pdf
      objectKey = uri.pathname.startsWith('/')
        ? uri.pathname.substring(1)
        : uri.pathname;
    } else if (uri.protocol === 'http:' || uri.protocol === 'https:') {
      // HTTPS format: https://bucket.s3.region.amazonaws.com/folder/file.pdf
      objectKey = uri.pathname.startsWith('/')
        ? uri.pathname.substring(1)
        : uri.pathname;
    } else {
      throw new Error('Invalid S3 path format. Expected s3://bucket/path or https://...');
    }

    const command = new GetObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
    });

    const url = await getSignedUrl(s3Client, command, {
      expiresIn: expiryInSeconds,
    });

    return url;
  } catch (error) {
    console.error('Presigned URL from path generation error:', error);
    throw new Error(`Failed to generate presigned URL from path: ${error.message}`);
  }
}

/**
 * Check if a file exists in S3
 * @param {string} folder - Folder path in S3
 * @param {string} fileName - File name
 * @returns {Promise<boolean>} True if file exists, false otherwise
 */
async function fileExists(folder, fileName) {
  try {
    const objectKey = `${folder}/${fileName}`;

    const command = new HeadObjectCommand({
      Bucket: bucketName,
      Key: objectKey,
    });

    await s3Client.send(command);
    return true;
  } catch (error) {
    if (error.name === 'NotFound' || error.$metadata?.httpStatusCode === 404) {
      return false;
    }
    console.error('S3 file exists check error:', error);
    throw new Error(`Failed to check if file exists: ${error.message}`);
  }
}

module.exports = {
  uploadFile,
  deleteFile,
  getPresignedUrl,
  getPresignedUrlFromPath,
  fileExists,
};
