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
      console.log('\n' + '='.repeat(70));
      console.log('📧 SEND INBOX MESSAGE - START');
      console.log('='.repeat(70));
      
      // Check if user is admin
      if (!user || !user.isAdmin) {
        console.log('❌ Unauthorized: Not an admin');
        throw new Error("Unauthorized: Admin access required");
      }

      console.log('✅ Admin authenticated:', user.id, user.username || user.email);

      const { 
        title, 
        content, 
        target_type, 
        user_ids, 
        filter_criteria,
        auto_expire = false,
        expire_days
      } = args;

      console.log('📋 Message details:');
      console.log('   Title:', title);
      console.log('   Content length:', content.length, 'chars');
      console.log('   Target type:', target_type);
      console.log('   User IDs:', user_ids);
      console.log('   Filter criteria:', filter_criteria);
      console.log('   Auto expire:', auto_expire);
      console.log('   Expire days:', expire_days);

      // Validate title length
      if (title.length > 100) {
        console.log('❌ Title too long:', title.length, 'chars');
        throw new Error("Title cannot exceed 100 characters");
      }

      // Calculate expiration date
      let expires_at = null;
      if (auto_expire && expire_days) {
        expires_at = new Date();
        expires_at.setDate(expires_at.getDate() + expire_days);
        console.log('⏰ Message will expire at:', expires_at);
      }

      // Create the message
      console.log('\n💾 Creating inbox message in database...');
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
      console.log('✅ Message created with ID:', message.id);

      // Get target users based on target_type
      let targetUsers = [];
      
      console.log('\n👥 Determining target users...');
      
      if (target_type === 'specific_users') {
        console.log('   Mode: Specific users');
        if (!user_ids || user_ids.length === 0) {
          console.log('❌ No user IDs provided');
          throw new Error("User IDs are required for specific_users target type");
        }
        console.log('   Looking for user IDs:', user_ids);
        targetUsers = await User.findAll({
          where: { id: { [Op.in]: user_ids } },
          attributes: ['id', 'fullname', 'email']
        });
        console.log('✅ Found', targetUsers.length, 'users');
        targetUsers.forEach(u => console.log('   -', u.id, u.fullname, u.email));
        
      } else if (target_type === 'all_users') {
        console.log('   Mode: All users');
        targetUsers = await User.findAll({
          attributes: ['id', 'fullname', 'email']
        });
        console.log('✅ Found', targetUsers.length, 'total users');
        
      } else if (target_type === 'filtered_users') {
        console.log('   Mode: Filtered users');
        if (!filter_criteria) {
          console.log('❌ No filter criteria provided');
          throw new Error("Filter criteria are required for filtered_users target type");
        }
        const criteria = JSON.parse(filter_criteria);
        console.log('   Criteria:', JSON.stringify(criteria, null, 2));
        
        console.log('\n🔍 Calling filterUsers function...');
        const filteredUserIds = await filterUsers(criteria);
        console.log('✅ Filter returned', filteredUserIds.length, 'user IDs:', filteredUserIds);
        
        if (filteredUserIds.length === 0) {
          console.log('⚠️ No users match the filter criteria');
        } else {
          console.log('   Fetching user details...');
          targetUsers = await User.findAll({
            where: { id: { [Op.in]: filteredUserIds } },
            attributes: ['id', 'fullname', 'email']
          });
          console.log('✅ Found', targetUsers.length, 'users:');
          targetUsers.forEach(u => console.log('   -', u.id, u.fullname, u.email));
        }
      }

      console.log('\n📊 Summary:');
      console.log('   Message ID:', message.id);
      console.log('   Target users:', targetUsers.length);

      // Create recipient records
      if (targetUsers.length > 0) {
        console.log('\n📝 Creating recipient records...');
        const recipientData = targetUsers.map(user => ({
          message_id: message.id,
          user_id: user.id,
          is_delivered: false,
          is_read: false,
        }));

        await InboxMessageRecipient.bulkCreate(recipientData);
        console.log('✅ Created', recipientData.length, 'recipient records');
      } else {
        console.log('⚠️ No recipient records to create (0 target users)');
      }

      // Send FCM notifications to target users only
      console.log('\n📱 FCM NOTIFICATION PROCESS');
      console.log('-'.repeat(70));
      
      try {
        if (targetUsers.length > 0) {
          const targetUserIds = targetUsers.map(user => user.id);
          console.log('   Target user IDs:', targetUserIds);
          
          const fcmTokens = [];
          
          // Collect FCM tokens for all target users
          console.log('   Collecting FCM tokens...');
          for (const userId of targetUserIds) {
            console.log('   - Checking user', userId, '...');
            const userTokens = await getUserFCMTokens(userId);
            console.log('     Found', userTokens.length, 'tokens');
            if (userTokens.length > 0) {
              console.log('     Tokens:', userTokens.map(t => t.substring(0, 20) + '...'));
            }
            fcmTokens.push(...userTokens);
          }
          
          console.log('\n   Total FCM tokens collected:', fcmTokens.length);
          
          if (fcmTokens.length > 0) {
            console.log('   Sending FCM notifications...');
            await sendNotificationToTokens(fcmTokens, {
              messageId: message.id,
              title: title,
            });
            
            console.log('✅ FCM notifications sent successfully');
            
            // Mark as delivered for users who have FCM tokens
            console.log('   Marking messages as delivered...');
            const [updatedCount] = await InboxMessageRecipient.update(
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
            console.log('✅ Marked', updatedCount, 'messages as delivered');
          } else {
            console.log('⚠️ No FCM tokens found for any target users');
            console.log('   Users need to:');
            console.log('   1. Install the mobile app');
            console.log('   2. Login at least once');
            console.log('   3. Grant notification permissions');
          }
        } else {
          console.log('⚠️ No target users - skipping FCM notifications');
        }
      } catch (fcmError) {
        console.error('❌ FCM notification failed:', fcmError.message);
        console.error('   Stack:', fcmError.stack);
        // Don't fail the entire operation if FCM fails
      }

      console.log('\n' + '='.repeat(70));
      console.log('✅ SEND INBOX MESSAGE - COMPLETE');
      console.log('   Message ID:', message.id);
      console.log('   Recipients:', targetUsers.length);
      console.log('='.repeat(70) + '\n');

      return message;
    } catch (error) {
      console.error('\n' + '='.repeat(70));
      console.error('❌ SEND INBOX MESSAGE - ERROR');
      console.error('='.repeat(70));
      console.error('Error:', error.message);
      console.error('Stack:', error.stack);
      console.error('='.repeat(70) + '\n');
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