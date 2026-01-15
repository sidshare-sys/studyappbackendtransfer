const { GraphQLObjectType, GraphQLInt, GraphQLString, GraphQLList } = require('graphql');

// Cleanup Result Type
const CleanupResultType = new GraphQLObjectType({
  name: 'ConversationCleanupResult',
  fields: {
    deleted: { type: GraphQLInt },
    message: { type: GraphQLString },
    deletedConversations: { 
      type: new GraphQLList(new GraphQLObjectType({
        name: 'DeletedConversationInfo',
        fields: {
          id: { type: GraphQLInt },
          studentName: { type: GraphQLString },
          studentEmail: { type: GraphQLString },
          subject: { type: GraphQLString },
          messageCount: { type: GraphQLInt },
          closedAt: { type: GraphQLString },
          deletedAt: { type: GraphQLString },
        }
      }))
    },
  },
});

// Manual Cleanup Mutation
const triggerConversationCleanup = {
  type: CleanupResultType,
  async resolve(parent, args, context) {
    try {
      // Check if user is admin (you might want to add proper authorization)
      if (!context.user || !context.user.isAdmin) {
        throw new Error('Only admins can trigger conversation cleanup');
      }

      // Get the cleanup service instance from the server context
      const cleanupService = context.cleanupService;
      if (!cleanupService) {
        throw new Error('Cleanup service not available');
      }

      const result = await cleanupService.manualCleanup();
      
      return {
        deleted: result.deleted,
        message: `Successfully deleted ${result.deleted} conversations`,
        deletedConversations: result.conversations.map(conv => ({
          id: conv.id,
          studentName: conv.studentName,
          studentEmail: conv.studentEmail,
          subject: conv.subject,
          messageCount: conv.messageCount,
          closedAt: conv.closedAt.toISOString(),
          deletedAt: conv.deletedAt.toISOString(),
        })),
      };
    } catch (error) {
      throw new Error(`Failed to trigger cleanup: ${error.message}`);
    }
  },
};

module.exports = {
  triggerConversationCleanup,
  CleanupResultType,
};