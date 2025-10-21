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
      resolve(parent, args) {
        if (parent.senderType === 'STUDENT') {
          return parent.getStudentSender().then(user => ({
            id: user.id,
            name: user.name,
            email: user.email,
            type: 'STUDENT',
          }));
        } else if (parent.senderType === 'ADMIN') {
          return parent.getAdminSender().then(admin => ({
            id: admin.id,
            name: admin.name,
            email: admin.email,
            type: 'ADMIN',
          }));
        }
        return null;
      },
    },
  }),
});

module.exports = ChatMessageType;