const {
  GraphQLObjectType,
  GraphQLID,
  GraphQLString,
  GraphQLList,
  GraphQLInt,
} = require('graphql');

const UserType = require('./UserType');
const AdminType = require('./AdminType');
const ChatMessageType = require('./ChatMessageType');

const ConversationType = new GraphQLObjectType({
  name: 'Conversation',
  fields: () => ({
    id: { type: GraphQLID },
    studentId: { type: GraphQLInt },
    adminId: { type: GraphQLInt },
    status: { type: GraphQLString },
    subject: { type: GraphQLString },
    lastMessageAt: { type: GraphQLString },
    priority: { type: GraphQLString },
    createdAt: { type: GraphQLString },
    updatedAt: { type: GraphQLString },
    
    // Associations
    student: {
      type: UserType,
      resolve(parent, args) {
        return parent.getStudent();
      },
    },
    admin: {
      type: AdminType,
      resolve(parent, args) {
        return parent.getAdmin();
      },
    },
    messages: {
      type: new GraphQLList(ChatMessageType),
      resolve(parent, args) {
        return parent.getMessages({
          order: [['sentAt', 'ASC']],
        });
      },
    },
    unreadCount: {
      type: GraphQLInt,
      resolve(parent, args, context) {
        // Count unread messages for the current user
        const { user, admin } = context;
        if (user) {
          // For students, count unread messages from admin
          return parent.getMessages({
            where: {
              senderType: 'ADMIN',
              isRead: false,
            },
          }).then(messages => messages.length);
        } else if (admin) {
          // For admins, count unread messages from student
          return parent.getMessages({
            where: {
              senderType: 'STUDENT',
              isRead: false,
            },
          }).then(messages => messages.length);
        }
        return 0;
      },
    },
  }),
});

module.exports = ConversationType;