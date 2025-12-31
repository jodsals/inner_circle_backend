const admin = require('firebase-admin');

// Initialize Firebase Admin SDK
const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_PATH || './firebase-service-account.json';

let app;
let db;

try {
  const serviceAccount = require(`../../${serviceAccountPath.replace('./', '')}`);

  app = admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    projectId: process.env.FIREBASE_PROJECT_ID || 'innercircle2025',
  });

  db = admin.firestore();

  console.log('Firebase Admin SDK initialized successfully');
} catch (error) {
  console.error('Error initializing Firebase Admin SDK:', error.message);
  // Continue without Firebase if initialization fails
  db = null;
}

module.exports = {
  admin,
  db,
};
