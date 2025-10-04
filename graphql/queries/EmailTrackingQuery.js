const {
  GraphQLObjectType,
  GraphQLList,
  GraphQLString,
  GraphQLInt,
  GraphQLBoolean,
} = require("graphql");
const { EmailTracking, User } = require("../models");

// Email Statistics Type
const EmailStatisticsType = new GraphQLObjectType({
  name: "EmailStatistics",
  fields: () => ({
    totalUsers: { type: GraphQLInt },
    withWelcomeEmail: { type: GraphQLInt },
    withoutWelcomeEmail: { type: GraphQLInt },
    emailsSent: { type: GraphQLInt },
    failedEmails: { type: GraphQLInt },
  }),
});

// Email History Type
const EmailHistoryType = new GraphQLObjectType({
  name: "EmailHistory",
  fields: () => ({
    id: { type: GraphQLInt },
    student: { type: GraphQLString },
    email: { type: GraphQLString },
    type: { type: GraphQLString },
    subject: { type: GraphQLString },
    status: { type: GraphQLString },
    sentAt: { type: GraphQLString },
    error: { type: GraphQLString },
  }),
});

// User with Email Status Type
const UserWithEmailStatusType = new GraphQLObjectType({
  name: "UserWithEmailStatus",
  fields: () => ({
    id: { type: GraphQLInt },
    firstName: { type: GraphQLString },
    lastName: { type: GraphQLString },
    email: { type: GraphQLString },
    phoneNumber: { type: GraphQLString },
    isVerified: { type: GraphQLBoolean },
    isPaid: { type: GraphQLBoolean },
    isOnline: { type: GraphQLBoolean },
    hasReceivedWelcomeEmail: { type: GraphQLBoolean },
    lastEmailSentAt: { type: GraphQLString },
  }),
});

// Get Email Statistics Query
const getEmailStatistics = {
  type: EmailStatisticsType,
  resolve: async () => {
    try {
      // Get total users count
      const totalUsers = await User.count();

      // Get users with welcome emails
      const usersWithWelcomeEmail = await EmailTracking.count({
        where: {
          emailType: 'welcome',
          status: 'sent'
        },
        distinct: true,
        col: 'userId'
      });

      // Get total emails sent
      const emailsSent = await EmailTracking.count({
        where: { status: 'sent' }
      });

      // Get failed emails
      const failedEmails = await EmailTracking.count({
        where: { status: 'failed' }
      });

      return {
        totalUsers,
        withWelcomeEmail: usersWithWelcomeEmail,
        withoutWelcomeEmail: totalUsers - usersWithWelcomeEmail,
        emailsSent,
        failedEmails,
      };
    } catch (error) {
      console.error('Error fetching email statistics:', error);
      // Return basic statistics if email tracking fails
      const totalUsers = await User.count();
      return {
        totalUsers,
        withWelcomeEmail: 0,
        withoutWelcomeEmail: totalUsers,
        emailsSent: 0,
        failedEmails: 0,
      };
    }
  },
};

// Get Email History Query
const getEmailHistory = {
  type: new GraphQLList(EmailHistoryType),
  args: {
    limit: { type: GraphQLInt },
    offset: { type: GraphQLInt },
  },
  resolve: async (parent, { limit = 50, offset = 0 }) => {
    try {
      const emailHistory = await EmailTracking.findAll({
        include: [
          {
            model: User,
            attributes: ['firstName', 'lastName', 'email'],
          },
        ],
        order: [['sentAt', 'DESC']],
        limit,
        offset,
      });

      return emailHistory.map(email => ({
        id: email.id,
        student: email.User ? `${email.User.firstName} ${email.User.lastName}` : 'Unknown',
        email: email.User ? email.User.email : email.recipientEmail,
        type: email.emailType,
        subject: email.subject,
        status: email.status,
        sentAt: email.sentAt ? email.sentAt.toISOString() : null,
        error: email.errorMessage,
      }));
    } catch (error) {
      console.error('Error fetching email history:', error);
      return [];
    }
  },
};

// Get Users with Email Status Query
const getUsersWithEmailStatus = {
  type: new GraphQLList(UserWithEmailStatusType),
  args: {
    limit: { type: GraphQLInt },
    offset: { type: GraphQLInt },
  },
  resolve: async (parent, { limit = 50, offset = 0 }) => {
    try {
      const users = await User.findAll({
        limit,
        offset,
        order: [['createdAt', 'DESC']],
      });

      // Get email tracking data for these users
      const userIds = users.map(user => user.id);
      const emailTrackingData = await EmailTracking.findAll({
        where: {
          userId: userIds,
          emailType: 'welcome',
          status: 'sent'
        },
        order: [['sentAt', 'DESC']],
      });

      // Create a map for quick lookup
      const emailTrackingMap = {};
      emailTrackingData.forEach(tracking => {
        if (!emailTrackingMap[tracking.userId]) {
          emailTrackingMap[tracking.userId] = tracking;
        }
      });

      return users.map(user => ({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        isVerified: user.isVerified,
        isPaid: user.isPaid,
        isOnline: user.isOnline,
        hasReceivedWelcomeEmail: !!emailTrackingMap[user.id],
        lastEmailSentAt: emailTrackingMap[user.id] ? 
          emailTrackingMap[user.id].sentAt.toISOString() : null,
      }));
    } catch (error) {
      console.error('Error fetching users with email status:', error);
      // Fallback to basic user data
      const users = await User.findAll({
        limit,
        offset,
        order: [['createdAt', 'DESC']],
      });

      return users.map(user => ({
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        phoneNumber: user.phoneNumber,
        isVerified: user.isVerified,
        isPaid: user.isPaid,
        isOnline: user.isOnline,
        hasReceivedWelcomeEmail: false,
        lastEmailSentAt: null,
      }));
    }
  },
};

module.exports = {
  getEmailStatistics,
  getEmailHistory,
  getUsersWithEmailStatus,
};