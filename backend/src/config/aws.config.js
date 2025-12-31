const { S3Client } = require('@aws-sdk/client-s3');

const awsConfig = {
  region: process.env.AWS_REGION || 'eu-central-1',
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  },
};

const s3Client = new S3Client(awsConfig);

const bucketName = process.env.AWS_BUCKET_NAME || 'innercircle-expert-docs';

module.exports = {
  s3Client,
  bucketName,
  region: awsConfig.region,
};
