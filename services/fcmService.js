const admin = require('../config/firebase');

/**
 * Send FCM notification to multiple tokens
 * @param {Array} tokens - Array of FCM tokens
 * @param {Object} messageData - Message data containing title, messageId, etc.
 * @returns {Promise} - FCM response
 */
async function sendNotificationToTokens(tokens, messageData) {
  if (!tokens || tokens.length === 0) {
    console.log('⚠️ No FCM tokens provided');
    return { successCount: 0, failureCount: 0 };
  }

  const message = {
    data: {
      messageId: messageData.messageId.toString(),
      type: 'inbox_message'
    },
    notification: {
      title: messageData.title,
      body: 'You have a new message'
    },
    tokens: tokens
  };

  try {
    const response = await admin.messaging().sendEachForMulticast(message);
    console.log(`✅ FCM sent successfully: ${response.successCount} success, ${response.failureCount} failures`);
    
    // Handle failed tokens (remove invalid ones)
    if (response.failureCount > 0) {
      const failedTokens = [];
      response.responses.forEach((resp, idx) => {
        if (!resp.success) {
          failedTokens.push(tokens[idx]);
          console.log(`❌ Failed token: ${tokens[idx]} - ${resp.error?.code}`);
        }
      });
      
      // TODO: Remove invalid tokens from database
      // await removeInvalidFCMTokens(failedTokens);
    }
    
    return response;
  } catch (error) {
    console.error('❌ FCM send error:', error);
    throw error;
  }
}

/**
 * Send FCM notification to a single token
 * @param {string} token - FCM token
 * @param {Object} messageData - Message data
 * @returns {Promise} - FCM response
 */
async function sendNotificationToToken(token, messageData) {
  return sendNotificationToTokens([token], messageData);
}

module.exports = {
  sendNotificationToTokens,
  sendNotificationToToken
};