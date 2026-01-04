const {
  GraphQLString,
  GraphQLInt,
  GraphQLBoolean,
  GraphQLList,
  GraphQLNonNull,
} = require("graphql");
const { InboxMessageType } = require("../types/InboxMessageType");
const { InboxMessage, InboxMessageRecipient, User } = require("../models");
const { getUserFCMTokens, getAllActiveFCMTokens } = require("../../utils/fcmHelper");
const { sendNotificationToTokens } = require("../../services/fcmService");
const { filterUsers } = require("../../utils/userFilterHelper");
const { Op } = require("sequelize");

/**
 * Send message to inbox
 */
const sendInboxMessage = {
  type: InboxMessageType,
  args: {
    title: { type: new GraphQLNonNull(GraphQLString) },
    content: { type: new GraphQLNonNull(GraphQLString) },
    target_type: { 
      type: new GraphQLNonNull(GraphQLString) // 'specific_users', 'all_users', 'filtered_users'
    },
    user_ids: { type: new GraphQLList(GraphQLInt) }, // For specific_users
    filter_criteria: { type: GraphQLString }, // JSON string for filtered_users
    auto_expire: { type: GraphQLBoolean },
    expire_days: { type: GraphQLInt },
  },
  resolve: async (parent, args, { user }) => {
    try {
      // Check if user is admin
      if (!user || !user.isAdmin) {
        throw new Error("Unauthorized: Admin access required");
      }

      const { 
        title, 
        content, 
        target_type, 
        user_ids, 
        filter_criteria,
        auto_expire = false,
        expire_days
      } = args;

      // Validate title length
      if (title.length > 100) {
        throw new Error("Title cannot exceed 100 characters");
      }

      // Calculate expiration date
      let expires_at = null;
      if (auto_expire && expire_days) {
        expires_at = new Date();
        expires_at.setDate(expires_at.getDate() + expire_days);
      }

      // Create the message
      const message = await InboxMessage.create({
        title,
        content,
        created_by_admin_id: user.id,
        target_type,
        target_criteria: filter_criteria ? JSON.parse(filter_criteria) : null,
        auto_expire,
        expire_days,
        expires_at,
      });

      // Get target users based on target_type
      let targetUsers = [];
      
      if (target_type === 'specific_users') {
        if (!user_ids || user_ids.length === 0) {
          throw new Error("User IDs are required for specific_users target type");
        }
        targetUsers = await User.findAll({
          where: { id: { [Op.in]: user_ids } },
          attributes: ['id']
        });
      } else if (target_type === 'all_users') {
        targetUsers = await User.findAll({
          attributes: ['id']
        });
      } else if (target_type === 'filtered_users') {
        if (!filter_criteria) {
          throw new Error("Filter criteria are required for filtered_users target type");
        }
        const criteria = JSON.parse(filter_criteria);
        const filteredUserIds = await filterUsers(criteria);
        targetUsers = await User.findAll({
          where: { id: { [Op.in]: filteredUserIds } },
          attributes: ['id']
        });
      }

      // Create recipient records
      const recipientData = targetUsers.map(user => ({
        message_id: message.id,
        user_id: user.id,
        is_delivered: false,
        is_read: false,
      }));

      await InboxMessageRecipient.bulkCreate(recipientData);

      // Send FCM notifications to target users only
      try {
        if (targetUsers.length > 0) {
          // Get FCM tokens for target users only
          const targetUserIds = targetUsers.map(user => user.id);
          const fcmTokens = [];
          
          // Collect FCM tokens for all target users
          for (const userId of targetUserIds) {
            const userTokens = await getUserFCMTokens(userId);
            fcmTokens.push(...userTokens);
          }
          
          console.log(`📱 Sending FCM notifications to ${fcmTokens.length} tokens for ${targetUsers.length} users`);
          
          if (fcmTokens.length > 0) {
            await sendNotificationToTokens(fcmTokens, {
              messageId: message.id,
              title: title,
            });
            
            console.log(`✅ FCM notifications sent for message: "${title}"`);
            
            // Mark as delivered for users who have FCM tokens
            await InboxMessageRecipient.update(
              { 
                is_delivered: true, 
                delivered_at: new Date() 
              },
              { 
                where: { 
                  message_id: message.id,
                  user_id: { [Op.in]: targetUserIds }
                } 
              }
            );
          } else {
            console.log(`⚠️ No FCM tokens found for target users`);
          }
        }
      } catch (fcmError) {
        console.error('❌ FCM notification failed:', fcmError);
        // Don't fail the entire operation if FCM fails
      }

      return message;
    } catch (error) {
      console.error('Send inbox message error:', error);
      throw error;
    }
  },
};

/**
 * Delete message from inbox (admin)
 */
const deleteInboxMessage = {
  type: GraphQLBoolean,
  args: {
    message_id: { type: new GraphQLNonNull(GraphQLInt) },
  },
  resolve: async (parent, args, { user }) => {
    try {
      // Check if user is admin
      if (!user || !user.isAdmin) {
        throw new Error("Unauthorized: Admin access required");
      }

      const { message_id } = args;

      // Get the message to check target type
      const message = await InboxMessage.findByPk(message_id);
      if (!message) {
        throw new Error("Message not found");
      }

      // Smart deletion based on target type
      if (message.target_type === 'all_users') {
        // Mark message as deleted (soft delete)
        await InboxMessage.update(
          { is_deleted: true },
          { where: { id: message_id } }
        );
      } else {
        // For specific users, mark both recipients as deleted by admin AND the message as deleted
        await InboxMessageRecipient.update(
          { is_deleted_by_admin: true },
          { where: { message_id } }
        );
        
        // Also mark the message itself as deleted for admin view
        await InboxMessage.update(
          { is_deleted: true },
          { where: { id: message_id } }
        );
      }

      return true;
    } catch (error) {
      console.error('Delete inbox message error:', error);
      throw error;
    }
  },
};

/**
 * Mark message as read (user)
 */
const markInboxMessageAsRead = {
  type: GraphQLBoolean,
  args: {
    message_id: { type: new GraphQLNonNull(GraphQLInt) },
  },
  resolve: async (parent, args, { user }) => {
    try {
      // Check if user is authenticated
      if (!user) {
        throw new Error("Unauthorized: User authentication required");
      }

      const { message_id } = args;

      // Update recipient record
      const [updatedRows] = await InboxMessageRecipient.update(
        { 
          is_read: true, 
          read_at: new Date() 
        },
        { 
          where: { 
            message_id, 
            user_id: user.id,
            is_read: false // Only update if not already read
          } 
        }
      );

      return updatedRows > 0;
    } catch (error) {
      console.error('Mark message as read error:', error);
      throw error;
    }
  },
};

module.exports = {
  sendInboxMessage,
  deleteInboxMessage,
  markInboxMessageAsRead,
};