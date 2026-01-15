const {
  GraphQLObjectType,
  GraphQLID,
  GraphQLString,
  GraphQLInt,
  GraphQLBoolean,
} = require('graphql');

const UserType = require('./UserType');
const AdminType = require('./AdminType');

const ChatMessageType = new GraphQLObjectType({
  name: 'ChatMessage',
  fields: () => ({
    id: { type: GraphQLID },
    conversationId: { type: GraphQLInt },
    senderType: { type: GraphQLString },
    senderId: { type: GraphQLInt },
    messageText: { type: GraphQLString },
    sentAt: { type: GraphQLString },
    isRead: { type: GraphQLBoolean },
    messageType: { type: GraphQLString },
    attachmentUrl: { type: GraphQLString },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
    
    // Associations
    conversation: {
      type: require('./ConversationType'),
      resolve(parent, args) {
        return parent.getConversation();
      },
    },
    sender: {
      type: new GraphQLObjectType({
        name: 'ChatMessageSender',
        fields: {
          id: { type: GraphQLID },
          name: { type: GraphQLString },
          email: { type: GraphQLString },
          type: { type: GraphQLString },
        },
      }),
      async resolve(parent, args) {
        try {
          const { User, Admin } = require('../models');
          
          if (parent.senderType === 'STUDENT') {
            const user = await User.findByPk(parent.senderId);
            if (user) {
              return {
                id: user.id,
                name: user.fullname || user.firstName || 'Student',
                email: user.email,
                type: 'STUDENT',
              };
            }
          } else if (parent.senderType === 'ADMIN') {
            const admin = await Admin.findByPk(parent.senderId);
            if (admin) {
              return {
                id: admin.id,
                name: admin.username || 'Admin',
                email: admin.email || 'admin@system.com',
                type: 'ADMIN',
              };
            }
          }
          
          // Return null if sender not found (will be handled gracefully by GraphQL)
          return null;
        } catch (error) {
          console.error('Error resolving message sender:', error);
          return null;
        }
      },
    },
  }),
});

module.exports = ChatMessageType;