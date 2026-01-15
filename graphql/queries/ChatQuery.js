const { GraphQLList, GraphQLString, GraphQLID, GraphQLInt, GraphQLBoolean, GraphQLObjectType } = require('graphql');
const PresetQuestionType = require('../types/PresetQuestionType');
const ConversationType = require('../types/ConversationType');
const ChatMessageType = require('../types/ChatMessageType');
const { PresetQuestion, Conversation, Message, User, Admin, Zone, School, FeeReceipt } = require('../models');
const { Op } = require('sequelize');

const ChatQuery = {
  // Get all active preset questions (public - no auth required)
  getPresetQuestions: {
    type: new GraphQLList(PresetQuestionType),
    args: {
      category: { type: GraphQLString },
      includeInactive: { type: GraphQLBoolean }
    },
    async resolve(parent, args) {
      try {
        const whereClause = {};
        
        // Only filter by isActive if includeInactive is not true
        if (!args.includeInactive) {
          whereClause.isActive = true;
        }
        
        if (args.category) {
          whereClause.category = args.category;
        }

        const presetQuestions = await PresetQuestion.findAll({
          where: whereClause,
          order: [['position', 'ASC'], ['createdAt', 'ASC']]
        });

        return presetQuestions;
      } catch (error) {
        console.error('Error fetching preset questions:', error);
        throw new Error('Failed to fetch preset questions');
      }
    }
  },

  // Get user's conversations (student only)
  getMyConversations: {
    type: new GraphQLList(ConversationType),
    args: {
      status: { type: GraphQLString },
      limit: { type: GraphQLInt },
      offset: { type: GraphQLInt }
    },
    async resolve(parent, args, context) {
      try {
        // Check authentication
        if (!context.user) {
          throw new Error('Authentication required');
        }

        // Only students can access their conversations
        if (context.user.role !== 'student') {
          throw new Error('Access denied. Students only.');
        }

        const whereClause = { studentId: context.user.id };
        
        if (args.status) {
          whereClause.status = args.status;
        }

        const options = {
          where: whereClause,
          include: [
            {
              model: User,
              as: 'student',
              attributes: ['id', 'firstName', 'lastName', 'email']
            },
            {
              model: Admin,
              as: 'admin',
              attributes: ['id', 'firstName', 'lastName', 'email'],
              required: false
            },
            {
              model: Message,
              as: 'messages',
              limit: 1,
              order: [['sentAt', 'DESC']],
              attributes: ['id', 'messageText', 'sentAt', 'senderType']
            }
          ],
          order: [['lastMessageAt', 'DESC']],
          limit: args.limit || 20,
          offset: args.offset || 0
        };

        const conversations = await Conversation.findAll(options);
        return conversations;
      } catch (error) {
        console.error('Error fetching user conversations:', error);
        throw new Error(error.message || 'Failed to fetch conversations');
      }
    }
  },

  // Get messages for a specific conversation
  getConversationMessages: {
    type: new GraphQLList(ChatMessageType),
    args: {
      conversationId: { type: GraphQLInt },
      limit: { type: GraphQLInt },
      offset: { type: GraphQLInt }
    },
    async resolve(parent, args, context) {
      try {
        if (!args.conversationId) {
          throw new Error('Conversation ID is required');
        }

        // Find the conversation first
        const conversation = await Conversation.findByPk(args.conversationId);
        if (!conversation) {
          throw new Error('Conversation not found');
        }

        const messages = await Message.findAll({
          where: { conversationId: args.conversationId },
          include: [
            {
              model: Conversation,
              as: 'conversation',
              attributes: ['id', 'subject', 'status']
            }
          ],
          order: [['sentAt', 'ASC']],
          limit: args.limit || 50,
          offset: args.offset || 0
        });

        return messages;
      } catch (error) {
        console.error('Error fetching conversation messages:', error);
        throw new Error(error.message || 'Failed to fetch messages');
      }
    }
  },

  // Get all conversations for admin
  getAllConversationsAdmin: {
    type: new GraphQLList(ConversationType),
    args: {
      status: { type: GraphQLString },
      priority: { type: GraphQLString },
      assignedToMe: { type: GraphQLString }, // 'true' or 'false'
      limit: { type: GraphQLInt },
      offset: { type: GraphQLInt }
    },
    async resolve(parent, args, context) {
      try {
        const whereClause = {};
        
        if (args.status) {
          whereClause.status = args.status;
        }

        if (args.priority) {
          whereClause.priority = args.priority;
        }

        if (args.assignedToMe === 'true' && context.user) {
          whereClause.adminId = context.user.id;
        } else if (args.assignedToMe === 'false') {
          whereClause.adminId = null;
        }

        const options = {
          where: whereClause,
          include: [
            {
              model: User,
              as: 'student',
              attributes: ['id', 'fullname', 'email']
            },
            {
              model: Admin,
              as: 'admin',
              attributes: ['id', 'username'],
              required: false
            },
            {
              model: Message,
              as: 'messages',
              limit: 1,
              order: [['sentAt', 'DESC']],
              attributes: ['id', 'messageText', 'sentAt', 'senderType']
            }
          ],
          order: [
            ['priority', 'DESC'],
            ['lastMessageAt', 'DESC']
          ],
          limit: args.limit || 50,
          offset: args.offset || 0
        };

        const conversations = await Conversation.findAll(options);
        return conversations;
      } catch (error) {
        console.error('Error fetching admin conversations:', error);
        throw new Error(error.message || 'Failed to fetch conversations');
      }
    }
  },

  // Get conversation statistics for admin dashboard
  getConversationStats: {
    type: new GraphQLObjectType({
      name: 'ConversationStats',
      fields: {
        totalConversations: { type: GraphQLInt },
        openConversations: { type: GraphQLInt },
        closedConversations: { type: GraphQLInt },
        unassignedConversations: { type: GraphQLInt },
        myAssignedConversations: { type: GraphQLInt }
      }
    }),
    async resolve(parent, args, context) {
      try {
        const [
          totalConversations,
          openConversations,
          closedConversations,
          unassignedConversations,
          myAssignedConversations
        ] = await Promise.all([
          Conversation.count(),
          Conversation.count({ where: { status: 'open' } }),
          Conversation.count({ where: { status: 'closed' } }),
          Conversation.count({ where: { adminId: null, status: 'open' } }),
          context.user ? Conversation.count({ where: { adminId: context.user.id, status: 'open' } }) : 0
        ]);

        return {
          totalConversations,
          openConversations,
          closedConversations,
          unassignedConversations,
          myAssignedConversations
        };
      } catch (error) {
        console.error('Error fetching conversation stats:', error);
        throw new Error('Failed to fetch conversation statistics');
      }
    }
  },

  // Get student details by ID
  getStudentById: {
    type: require('../types/UserType'),
    args: {
      id: { type: GraphQLInt }
    },
    async resolve(parent, args) {
      try {
        if (!args.id) {
          throw new Error('Student ID is required');
        }

        const student = await User.findByPk(args.id, {
          include: [
            {
              model: Zone,
              as: 'zone',
              attributes: ['id', 'name'],
              required: false
            },
            {
              model: School,
              as: 'school',
              attributes: ['id', 'name'],
              required: false
            },
            {
              model: FeeReceipt,
              as: 'feeReceipt',
              attributes: ['id', 'receiptNumber', 'amount', 'currency', 'paymentMode', 'generatedAt', 'createdAt'],
              required: false
            }
          ]
        });

        if (!student) {
          throw new Error('Student not found');
        }

        return student;
      } catch (error) {
        console.error('Error fetching student details:', error);
        throw new Error(error.message || 'Failed to fetch student details');
      }
    }
  }
};

module.exports = ChatQuery;