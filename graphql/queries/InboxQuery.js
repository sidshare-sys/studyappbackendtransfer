const {
  GraphQLString,
  GraphQLInt,
  GraphQLBoolean,
  GraphQLList,
  GraphQLNonNull,
  GraphQLObjectType,
} = require("graphql");
const { InboxMessageType, UserInboxMessageType } = require("../types/InboxMessageType");
const { InboxMessage, InboxMessageRecipient, User, Admin } = require("../models");
const { getFilterOptions } = require("../../utils/userFilterHelper");
const { Op } = require("sequelize");

/**
 * Get user's inbox messages
 */
const getUserInboxMessages = {
  type: new GraphQLList(UserInboxMessageType),
  args: {
    limit: { type: GraphQLInt, defaultValue: 20 },
    offset: { type: GraphQLInt, defaultValue: 0 },
    search: { type: GraphQLString },
  },
  resolve: async (parent, args, { user }) => {
    try {
      // Check if user is authenticated
      if (!user) {
        throw new Error("Unauthorized: User authentication required");
      }

      const { limit, offset, search } = args;

      // Build where conditions
      let messageWhere = {
        is_deleted: false,
      };

      // Add expiration filter
      messageWhere[Op.or] = [
        { expires_at: null },
        { expires_at: { [Op.gt]: new Date() } }
      ];

      // Add search filter
      if (search) {
        messageWhere[Op.or] = [
          { title: { [Op.like]: `%${search}%` } },
          { content: { [Op.like]: `%${search}%` } }
        ];
      }

      // Get messages for this user
      const messages = await InboxMessage.findAll({
        where: messageWhere,
        include: [
          {
            model: InboxMessageRecipient,
            as: 'recipients',
            where: {
              user_id: user.id,
              is_deleted_by_admin: false
            },
            attributes: ['is_read', 'read_at']
          }
        ],
        order: [['created_at', 'DESC']],
        limit,
        offset,
      });

      // Transform data for user view
      return messages.map(message => ({
        id: message.id,
        title: message.title,
        content: message.content,
        created_at: message.created_at,
        expires_at: message.expires_at,
        is_read: message.recipients[0]?.is_read || false,
        read_at: message.recipients[0]?.read_at || null,
      }));
    } catch (error) {
      console.error('Get user inbox messages error:', error);
      throw error;
    }
  },
};

/**
 * Get admin's sent messages with statistics
 */
const getAdminInboxMessages = {
  type: new GraphQLList(InboxMessageType),
  args: {
    limit: { type: GraphQLInt, defaultValue: 10 },
    offset: { type: GraphQLInt, defaultValue: 0 },
    search: { type: GraphQLString },
    page: { type: GraphQLInt, defaultValue: 1 },
  },
  resolve: async (parent, args, { user }) => {
    try {
      // Check if user is admin
      if (!user || !user.isAdmin) {
        throw new Error("Unauthorized: Admin access required");
      }

      const { limit, offset, search, page } = args;
      
      // Calculate offset from page if provided
      const calculatedOffset = page ? (page - 1) * limit : offset;

      // Build where conditions
      let where = {
        is_deleted: false,
      };

      // Add search filter with better search capabilities
      if (search && search.trim()) {
        const searchTerm = `%${search.trim()}%`;
        where[Op.or] = [
          { title: { [Op.like]: searchTerm } },
          { content: { [Op.like]: searchTerm } }
        ];
      }

      // Get messages with admin info
      const messages = await InboxMessage.findAll({
        where,
        include: [
          {
            model: Admin,
            as: 'createdByAdmin',
            attributes: ['id', 'username']
          }
        ],
        order: [['created_at', 'DESC']],
        limit,
        offset: calculatedOffset,
      });

      return messages;
    } catch (error) {
      console.error('Get admin inbox messages error:', error);
      throw error;
    }
  },
};

/**
 * Get message statistics for admin
 */
const getInboxMessageStats = {
  type: InboxMessageType,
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

      const message = await InboxMessage.findByPk(message_id, {
        include: [
          {
            model: Admin,
            as: 'createdByAdmin',
            attributes: ['id', 'username']
          }
        ]
      });

      if (!message) {
        throw new Error("Message not found");
      }

      return message;
    } catch (error) {
      console.error('Get inbox message stats error:', error);
      throw error;
    }
  },
};

/**
 * Get unread message count for user
 */
const getUnreadMessageCount = {
  type: GraphQLInt,
  resolve: async (parent, args, { user }) => {
    try {
      // Check if user is authenticated
      if (!user) {
        throw new Error("Unauthorized: User authentication required");
      }

      const count = await InboxMessageRecipient.count({
        where: {
          user_id: user.id,
          is_read: false,
          is_deleted_by_admin: false
        },
        include: [
          {
            model: InboxMessage,
            as: 'message',
            where: {
              is_deleted: false,
              [Op.or]: [
                { expires_at: null },
                { expires_at: { [Op.gt]: new Date() } }
              ]
            }
          }
        ]
      });

      return count;
    } catch (error) {
      console.error('Get unread message count error:', error);
      throw error;
    }
  },
};

module.exports = {
  getUserInboxMessages,
  getAdminInboxMessages,
  getInboxMessageStats,
  getUnreadMessageCount,
};

/**
 * Get filter options for admin UI
 */
const FilterOptionType = new GraphQLObjectType({
  name: "FilterOption",
  fields: {
    id: { type: GraphQLInt },
    name: { type: GraphQLString },
  },
});

const FilterOptionsType = new GraphQLObjectType({
  name: "FilterOptions",
  fields: {
    countries: { type: new GraphQLList(FilterOptionType) },
    examPackages: { type: new GraphQLList(FilterOptionType) },
    classLevels: { type: new GraphQLList(GraphQLString) },
  },
});

const getInboxFilterOptions = {
  type: FilterOptionsType,
  resolve: async (parent, args, { user }) => {
    try {
      // Check if user is admin
      if (!user || !user.isAdmin) {
        throw new Error("Unauthorized: Admin access required");
      }

      return await getFilterOptions();
    } catch (error) {
      console.error('Get inbox filter options error:', error);
      throw error;
    }
  },
};

/**
 * Get total count of admin messages for pagination
 */
const getAdminInboxMessagesCount = {
  type: GraphQLInt,
  args: {
    search: { type: GraphQLString },
  },
  resolve: async (parent, args, { user }) => {
    try {
      // Check if user is admin
      if (!user || !user.isAdmin) {
        throw new Error("Unauthorized: Admin access required");
      }

      const { search } = args;

      // Build where conditions
      let where = {
        is_deleted: false,
      };

      // Add search filter
      if (search && search.trim()) {
        const searchTerm = `%${search.trim()}%`;
        where[Op.or] = [
          { title: { [Op.like]: searchTerm } },
          { content: { [Op.like]: searchTerm } }
        ];
      }

      const count = await InboxMessage.count({ where });
      return count;
    } catch (error) {
      console.error('Get admin inbox messages count error:', error);
      throw error;
    }
  },
};

module.exports = {
  getUserInboxMessages,
  getAdminInboxMessages,
  getAdminInboxMessagesCount,
  getInboxMessageStats,
  getUnreadMessageCount,
  getInboxFilterOptions,
};