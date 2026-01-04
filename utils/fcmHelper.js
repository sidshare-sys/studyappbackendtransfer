const { UserFCMToken } = require('../graphql/models');

/**
 * Validate FCM token format
 * @param {string} token - FCM token to validate
 * @returns {boolean} - True if valid format
 */
function isValidFCMTokenFormat(token) {
  if (!token || typeof token !== 'string') return false;
  
  // Basic validation - FCM tokens are typically 50-200 characters
  if (token.length < 50 || token.length > 200) return false;
  
  // FCM tokens contain alphanumeric characters, underscores, hyphens, and colons
  // Format is typically: [instanceId]:[registrationToken]
  const fcmPattern = /^[a-zA-Z0-9_:-]+$/;
  return fcmPattern.test(token);
}

/**
 * Check if FCM token exists for user
 * @param {number} userId - User ID
 * @param {string} fcmToken - FCM token to check
 * @returns {Promise<boolean>} - True if token exists
 */
async function checkFCMTokenExists(userId, fcmToken) {
  try {
    const existingToken = await UserFCMToken.findOne({
      where: {
        user_id: userId,
        fcm_token: fcmToken,
        is_active: true
      }
    });
    return !!existingToken;
  } catch (error) {
    console.error('Error checking FCM token:', error);
    return false;
  }
}

/**
 * Add FCM token to user
 * @param {number} userId - User ID
 * @param {string} fcmToken - FCM token
 * @param {string} platform - Platform (android/ios)
 * @param {string} deviceInfo - Device information
 * @returns {Promise<boolean>} - True if successful
 */
async function addFCMTokenToUser(userId, fcmToken, platform, deviceInfo = null) {
  try {
    await UserFCMToken.create({
      user_id: userId,
      fcm_token: fcmToken,
      platform: platform,
      device_info: deviceInfo,
      is_active: true
    });
    console.log(`✅ FCM token added for user ${userId} on ${platform}`);
    return true;
  } catch (error) {
    // Handle duplicate token error gracefully
    if (error.name === 'SequelizeUniqueConstraintError') {
      console.log(`⚠️ FCM token already exists: ${fcmToken}`);
      return true; // Token already exists, which is fine
    }
    console.error('Error adding FCM token:', error);
    return false;
  }
}

/**
 * Get all FCM tokens for a user
 * @param {number} userId - User ID
 * @returns {Promise<Array>} - Array of FCM tokens
 */
async function getUserFCMTokens(userId) {
  try {
    const tokens = await UserFCMToken.findAll({
      where: {
        user_id: userId,
        is_active: true
      },
      attributes: ['fcm_token', 'platform', 'device_info']
    });
    return tokens.map(token => token.fcm_token);
  } catch (error) {
    console.error('Error getting user FCM tokens:', error);
    return [];
  }
}

/**
 * Get all active FCM tokens for all users
 * @returns {Promise<Array>} - Array of all active FCM tokens
 */
async function getAllActiveFCMTokens() {
  try {
    const tokens = await UserFCMToken.findAll({
      where: {
        is_active: true
      },
      attributes: ['fcm_token']
    });
    return tokens.map(token => token.fcm_token);
  } catch (error) {
    console.error('Error getting all FCM tokens:', error);
    return [];
  }
}

module.exports = {
  isValidFCMTokenFormat,
  checkFCMTokenExists,
  addFCMTokenToUser,
  getUserFCMTokens,
  getAllActiveFCMTokens
};