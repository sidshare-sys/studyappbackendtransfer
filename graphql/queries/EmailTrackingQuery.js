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
    fullname: { type: GraphQLString },
    email: { type: GraphQLString },
    mobile: { type: GraphQLString },
    class: { type: GraphQLString },
    country: { type: GraphQLString },
    isVerified: { type: GraphQLBoolean },
    isPaid: { type: GraphQLBoolean },
    isOnlineExam: { type: GraphQLBoolean },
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

      // Count users who have received welcome emails
      const usersWithWelcomeEmail = await EmailTracking.count({
        where: {
          emailType: ['welcome', 'bulk'], // Include both welcome and bulk emails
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
            attributes: ['fullname', 'email'],
          },
        ],
        order: [['sentAt', 'DESC']],
        limit,
        offset,
      });

      return emailHistory.map(email => ({
        id: email.id,
        student: email.User ? email.User.fullname : 'Unknown',
        email: email.User ? email.User.email : email.email, // Use email from EmailTracking if User not found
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
    page: { type: GraphQLInt },
    limit: { type: GraphQLInt },
    search: { type: GraphQLString },
  },
  resolve: async (parent, { page = 1, limit = 20, search }) => {
    try {
      const offset = (page - 1) * limit;
      
      // Build where clause for search
      const whereClause = {};
      if (search && search.trim()) {
        const { Op } = require('sequelize');
        whereClause[Op.or] = [
          { fullname: { [Op.iLike]: `%${search.trim()}%` } },
          { email: { [Op.iLike]: `%${search.trim()}%` } },
        ];
      }

      const users = await User.findAll({
        where: whereClause,
        limit,
        offset,
        order: [['createdAt', 'DESC']],
      });

      // Get email tracking data for these users
      const userIds = users.map(user => user.id);
      const emailTrackingData = await EmailTracking.findAll({
        where: {
          userId: userIds,
          emailType: ['welcome', 'bulk'], // Include both welcome and bulk emails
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
        fullname: user.fullname,
        email: user.email,
        mobile: user.mobile,
        class: user.class,
        country: user.country,
        isVerified: user.isVerified,
        isPaid: user.isPaid,
        isOnlineExam: user.isOnlineExam,
        hasReceivedWelcomeEmail: !!emailTrackingMap[user.id],
        lastEmailSentAt: emailTrackingMap[user.id] ? 
          emailTrackingMap[user.id].sentAt.toISOString() : null,
      }));
    } catch (error) {
      console.error('Error fetching users with email status:', error);
      // Fallback to basic user data
      const offset = (page - 1) * limit;
      
      // Build where clause for search
      const whereClause = {};
      if (search && search.trim()) {
        const { Op } = require('sequelize');
        whereClause[Op.or] = [
          { fullname: { [Op.iLike]: `%${search.trim()}%` } },
          { email: { [Op.iLike]: `%${search.trim()}%` } },
        ];
      }

      const users = await User.findAll({
        where: whereClause,
        limit,
        offset,
        order: [['createdAt', 'DESC']],
      });

      return users.map(user => ({
        id: user.id,
        fullname: user.fullname,
        email: user.email,
        mobile: user.mobile,
        class: user.class,
        country: user.country,
        isVerified: user.isVerified,
        isPaid: user.isPaid,
        isOnlineExam: user.isOnlineExam,
        hasReceivedWelcomeEmail: false,
        lastEmailSentAt: null,
      }));
    }
  },
};

module.exports = {
  getEmailStatistics,
  getEmailHistory,
  getEmailTrackingHistory: getEmailHistory, // Alias for frontend compatibility
  getUsersWithEmailStatus,
};