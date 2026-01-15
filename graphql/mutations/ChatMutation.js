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
      const { Conversation, Message } = require('../models');

      // Verify conversation exists
      const conversation = await Conversation.findByPk(args.conversationId);
      if (!conversation) {
        throw new Error('Conversation not found');
      }

      // Default to ADMIN sender type if no user context
      const senderType = context.user ? 'STUDENT' : 'ADMIN';
      const senderId = context.user ? context.user.id : (context.admin ? context.admin.id : 1);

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
        status: conversation.status === 'OPEN' && senderType === 'ADMIN' ? 'IN_PROGRESS' : conversation.status,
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
      const { Conversation } = require('../models');

      const conversation = await Conversation.findByPk(args.conversationId);
      if (!conversation) {
        throw new Error('Conversation not found');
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

// Claim Conversation
const claimConversation = {
  type: ConversationType,
  args: {
    conversationId: { type: new GraphQLNonNull(GraphQLInt) },
  },
  async resolve(parent, args, context) {
    try {
      const { Conversation } = require('../models');

      const conversation = await Conversation.findByPk(args.conversationId);
      if (!conversation) {
        throw new Error('Conversation not found');
      }

      // Use admin ID from context if available, otherwise use default admin ID
      const adminId = context.admin ? context.admin.id : (context.user ? context.user.id : 1);

      await conversation.update({
        adminId: adminId,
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
      const { Conversation, Message } = require('../models');

      const conversation = await Conversation.findByPk(args.conversationId);
      if (!conversation) {
        throw new Error('Conversation not found');
      }

      // Mark all messages as read for this conversation
      await Message.update(
        { isRead: true },
        { where: { conversationId: args.conversationId, isRead: false } }
      );

      return { message: 'Messages marked as read', success: true };
    } catch (error) {
      throw new Error(`Failed to mark messages as read: ${error.message}`);
    }
  },
};

// Create Preset Question
const createPresetQuestion = {
  type: PresetQuestionType,
  args: {
    questionText: { type: new GraphQLNonNull(GraphQLString) },
    answerText: { type: new GraphQLNonNull(GraphQLString) },
    category: { type: new GraphQLNonNull(GraphQLString) },
    position: { type: GraphQLInt },
  },
  async resolve(parent, args, context) {
    try {
      const { PresetQuestion } = require('../models');

      const presetQuestion = await PresetQuestion.create({
        questionText: args.questionText,
        answerText: args.answerText,
        category: args.category,
        position: args.position || 0,
        isActive: true,
      });

      return presetQuestion;
    } catch (error) {
      throw new Error(`Failed to create preset question: ${error.message}`);
    }
  },
};

// Update Preset Question
const updatePresetQuestion = {
  type: PresetQuestionType,
  args: {
    id: { type: new GraphQLNonNull(GraphQLID) },
    questionText: { type: GraphQLString },
    answerText: { type: GraphQLString },
    category: { type: GraphQLString },
    position: { type: GraphQLInt },
    isActive: { type: GraphQLBoolean },
  },
  async resolve(parent, args, context) {
    try {
      const { PresetQuestion } = require('../models');

      const presetQuestion = await PresetQuestion.findByPk(args.id);
      if (!presetQuestion) {
        throw new Error('Preset question not found');
      }

      const updateData = {};
      if (args.questionText !== undefined) updateData.questionText = args.questionText;
      if (args.answerText !== undefined) updateData.answerText = args.answerText;
      if (args.category !== undefined) updateData.category = args.category;
      if (args.position !== undefined) updateData.position = args.position;
      if (args.isActive !== undefined) updateData.isActive = args.isActive;

      await presetQuestion.update(updateData);

      return presetQuestion;
    } catch (error) {
      throw new Error(`Failed to update preset question: ${error.message}`);
    }
  },
};

// Delete Preset Question
const deletePresetQuestion = {
  type: MessageType,
  args: {
    id: { type: new GraphQLNonNull(GraphQLID) },
  },
  async resolve(parent, args, context) {
    try {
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