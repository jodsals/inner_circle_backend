const { db } = require('../config/firebase.config');

/**
 * Submit a new expert verification request to Firestore
 * @param {Object} data - Verification request data
 * @returns {Promise<string>} Document ID
 */
async function submitVerificationRequest(data) {
  try {
    if (!db) {
      throw new Error('Firestore is not initialized');
    }

    const {
      userId,
      userName,
      userEmail,
      userPhotoUrl,
      expertiseDescription,
      documentUrls,
    } = data;

    const verificationRequest = {
      userId,
      userName,
      userEmail,
      userPhotoUrl: userPhotoUrl || null,
      expertiseDescription,
      documentUrls,
      status: 'pending',
      createdAt: new Date(),
    };

    const docRef = await db
      .collection('expertVerificationRequests')
      .add(verificationRequest);

    return docRef.id;
  } catch (error) {
    console.error('Firestore submission error:', error);
    throw new Error(`Failed to submit verification request: ${error.message}`);
  }
}

/**
 * Approve an expert verification request
 * @param {string} requestId - Request document ID
 * @param {string} adminUserId - Admin user ID
 * @param {string} badgeDescription - Badge description
 */
async function approveVerificationRequest(requestId, adminUserId, badgeDescription) {
  try {
    if (!db) {
      throw new Error('Firestore is not initialized');
    }

    await db
      .collection('expertVerificationRequests')
      .doc(requestId)
      .update({
        status: 'approved',
        reviewedAt: new Date(),
        reviewedBy: adminUserId,
        badgeDescription,
      });
  } catch (error) {
    console.error('Firestore approval error:', error);
    throw new Error(`Failed to approve verification request: ${error.message}`);
  }
}

/**
 * Reject an expert verification request
 * @param {string} requestId - Request document ID
 * @param {string} adminUserId - Admin user ID
 * @param {string} rejectionReason - Rejection reason
 */
async function rejectVerificationRequest(requestId, adminUserId, rejectionReason) {
  try {
    if (!db) {
      throw new Error('Firestore is not initialized');
    }

    await db
      .collection('expertVerificationRequests')
      .doc(requestId)
      .update({
        status: 'rejected',
        reviewedAt: new Date(),
        reviewedBy: adminUserId,
        rejectionReason,
      });
  } catch (error) {
    console.error('Firestore rejection error:', error);
    throw new Error(`Failed to reject verification request: ${error.message}`);
  }
}

module.exports = {
  submitVerificationRequest,
  approveVerificationRequest,
  rejectVerificationRequest,
};
