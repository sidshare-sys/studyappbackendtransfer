const {
  GraphQLString,
  GraphQLInt,
  GraphQLID,
  GraphQLNonNull,
  GraphQLBoolean,
} = require('graphql');

const ConversationType = require('../types/ConversationType');
const ChatMessageType = require('../types/ChatMessageType');
const PresetQuestionType = require('../types/PresetQuestionType');
const PresetQuestionInputType = require('../types/PresetQuestionInputType');
const MessageType = require('../types/MessageType');

const { verifyToken } = require('../../utils/auth');
const { 
  emitNewMessage, 
  emitConversationUpdate, 
  emitConversationClaimed, 
  emitConversationClosed 
} = require('../../utils/socket');

// Start New Conversation
const startNewConversation = {
  type: ConversationType,
  args: {
    subject: { type: GraphQLString },
    priority: { type: GraphQLString },
    initialMessage: { type: new GraphQLNonNull(GraphQLString) },
  },
  async resolve(parent, args, context) {
    try {
      const { user } = context;
      if (!user) {
        throw new Error('Authentication required');
      }

      const { PresetQuestion, Conversation, Message } = require('../models');

      // Create new conversation
      const conversation = await Conversation.create({
        studentId: user.id,
        subject: args.subject || 'General Support',
        priority: args.priority || 'MEDIUM',
        status: 'OPEN',
        lastMessageAt: new Date(),
      });

      // Create initial message
      await Message.create({
        conversationId: conversation.id,
        senderType: 'STUDENT',
        senderId: user.id,
        messageText: args.initialMessage,
        sentAt: new Date(),
        messageType: 'TEXT',
      });

      return conversation;
    } catch (error) {
      throw new Error(`Failed to start conversation: ${error.message}`);
    }
  },
};

// Send Message
const sendMessage = {
  type: ChatMessageType,
  args: {
    conversationId: { type: new GraphQLNonNull(GraphQLInt) },
    messageText: { type: new GraphQLNonNull(GraphQLString) },
    messageType: { type: GraphQLString },
    attachmentUrl: { type: GraphQLString },
  },
  async resolve(parent, args, context) {
    try {
      const { user, admin } = context;
      if (!user && !admin) {
        throw new Error('Authentication required');
      }

      const { Conversation, Message } = require('../models');

      // Verify conversation exists and user has access
      const conversation = await Conversation.findByPk(args.conversationId);
      if (!conversation) {
        throw new Error('Conversation not found');
      }

      // Check permissions
      if (user && conversation.studentId !== user.id) {
        throw new Error('Access denied');
      }

      const senderType = user ? 'STUDENT' : 'ADMIN';
      const senderId = user ? user.id : admin.id;

      // Create message
      const message = await Message.create({
        conversationId: args.conversationId,
        senderType,
        senderId,
        messageText: args.messageText,
        sentAt: new Date(),
        messageType: args.messageType || 'TEXT',
        attachmentUrl: args.attachmentUrl,
      });

      // Update conversation's lastMessageAt
      await conversation.update({
        lastMessageAt: new Date(),
        status: conversation.status === 'OPEN' && admin ? 'IN_PROGRESS' : conversation.status,
      });

      // Emit real-time events
      emitNewMessage(args.conversationId, message);
      emitConversationUpdate(args.conversationId, conversation);

      return message;
    } catch (error) {
      throw new Error(`Failed to send message: ${error.message}`);
    }
  },
};

// Close Conversation
const closeConversation = {
  type: ConversationType,
  args: {
    conversationId: { type: new GraphQLNonNull(GraphQLInt) },
  },
  async resolve(parent, args, context) {
    try {
      const { user, admin } = context;
      if (!user && !admin) {
        throw new Error('Authentication required');
      }

      const { Conversation } = require('../models');

      const conversation = await Conversation.findByPk(args.conversationId);
      if (!conversation) {
        throw new Error('Conversation not found');
      }

      // Check permissions
      if (user && conversation.studentId !== user.id) {
        throw new Error('Access denied');
      }

      await conversation.update({
        status: 'CLOSED',
      });

      // Emit real-time event
      emitConversationClosed(args.conversationId, conversation);

      return conversation;
    } catch (error) {
      throw new Error(`Failed to close conversation: ${error.message}`);
    }
  },
};

// Claim Conversation (Admin only)
const claimConversation = {
  type: ConversationType,
  args: {
    conversationId: { type: new GraphQLNonNull(GraphQLInt) },
  },
  async resolve(parent, args, context) {
    try {
      const { admin } = context;
      if (!admin) {
        throw new Error('Admin authentication required');
      }

      const { Conversation } = require('../models');

      const conversation = await Conversation.findByPk(args.conversationId);
      if (!conversation) {
        throw new Error('Conversation not found');
      }

      await conversation.update({
        adminId: admin.id,
        status: 'IN_PROGRESS',
      });

      // Emit real-time event
      emitConversationClaimed(args.conversationId, conversation);

      return conversation;
    } catch (error) {
      throw new Error(`Failed to claim conversation: ${error.message}`);
    }
  },
};

// Mark Messages as Read
const markMessagesAsRead = {
  type: MessageType,
  args: {
    conversationId: { type: new GraphQLNonNull(GraphQLInt) },
  },
  async resolve(parent, args, context) {
    try {
      const { user, admin } = context;
      if (!user && !admin) {
        throw new Error('Authentication required');
      }

      const { Conversation, Message } = require('../models');

      const conversation = await Conversation.findByPk(args.conversationId);
      if (!conversation) {
        throw new Error('Conversation not found');
      }

      // Check permissions
      if (user && conversation.studentId !== user.id) {
        throw new Error('Access denied');
      }

      // Mark messages as read based on user type
      const whereClause = {
        conversationId: args.conversationId,
        isRead: false,
      };

      if (user) {
        // Student marking admin messages as read
        whereClause.senderType = 'ADMIN';
      } else {
        // Admin marking student messages as read
        whereClause.senderType = 'STUDENT';
      }

      await Message.update(
        { isRead: true },
        { where: whereClause }
      );

      return { message: 'Messages marked as read', success: true };
    } catch (error) {
      throw new Error(`Failed to mark messages as read: ${error.message}`);
    }
  },
};

// Create Preset Question (Admin only)
const createPresetQuestion = {
  type: PresetQuestionType,
  args: {
    input: { type: new GraphQLNonNull(PresetQuestionInputType) },
  },
  async resolve(parent, args, context) {
    try {
      const { admin } = context;
      if (!admin) {
        throw new Error('Admin authentication required');
      }

      const { PresetQuestion } = require('../models');

      const presetQuestion = await PresetQuestion.create({
        questionText: args.input.questionText,
        answerText: args.input.answerText,
        category: args.input.category,
        position: args.input.position || 0,
        isActive: args.input.isActive !== undefined ? args.input.isActive : true,
      });

      return presetQuestion;
    } catch (error) {
      throw new Error(`Failed to create preset question: ${error.message}`);
    }
  },
};

// Update Preset Question (Admin only)
const updatePresetQuestion = {
  type: PresetQuestionType,
  args: {
    id: { type: new GraphQLNonNull(GraphQLID) },
    input: { type: new GraphQLNonNull(PresetQuestionInputType) },
  },
  async resolve(parent, args, context) {
    try {
      const { admin } = context;
      if (!admin) {
        throw new Error('Admin authentication required');
      }

      const { PresetQuestion } = require('../models');

      const presetQuestion = await PresetQuestion.findByPk(args.id);
      if (!presetQuestion) {
        throw new Error('Preset question not found');
      }

      await presetQuestion.update({
        questionText: args.input.questionText,
        answerText: args.input.answerText,
        category: args.input.category,
        position: args.input.position,
        isActive: args.input.isActive,
      });

      return presetQuestion;
    } catch (error) {
      throw new Error(`Failed to update preset question: ${error.message}`);
    }
  },
};

// Delete Preset Question (Admin only)
const deletePresetQuestion = {
  type: MessageType,
  args: {
    id: { type: new GraphQLNonNull(GraphQLID) },
  },
  async resolve(parent, args, context) {
    try {
      const { admin } = context;
      if (!admin) {
        throw new Error('Admin authentication required');
      }

      const { PresetQuestion } = require('../models');

      const presetQuestion = await PresetQuestion.findByPk(args.id);
      if (!presetQuestion) {
        throw new Error('Preset question not found');
      }

      await presetQuestion.destroy();

      return { message: 'Preset question deleted successfully', success: true };
    } catch (error) {
      throw new Error(`Failed to delete preset question: ${error.message}`);
    }
  },
};

module.exports = {
  startNewConversation,
  sendMessage,
  closeConversation,
  claimConversation,
  markMessagesAsRead,
  createPresetQuestion,
  updatePresetQuestion,
  deletePresetQuestion,
};