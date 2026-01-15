const { GraphQLObjectType, GraphQLInt, GraphQLString, GraphQLBoolean } = require('graphql');

// Cleanup Stats Type
const CleanupStatsType = new GraphQLObjectType({
  name: 'ConversationCleanupStats',
  fields: {
    eligibleForDeletion: { type: GraphQLInt },
    recentlyClosed: { type: GraphQLInt },
    cutoffTime: { type: GraphQLString },
    isServiceRunning: { type: GraphQLBoolean },
  },
});

// Get Cleanup Stats Query
const getConversationCleanupStats = {
  type: CleanupStatsType,
  async resolve(parent, args, context) {
    try {
      // Get the cleanup service instance from the server context
      const cleanupService = context.cleanupService;
      if (!cleanupService) {
        throw new Error('Cleanup service not available');
      }

      const stats = await cleanupService.getCleanupStats();
      
      return {
        eligibleForDeletion: stats.eligibleForDeletion,
        recentlyClosed: stats.recentlyClosed,
        cutoffTime: stats.cutoffTime.toISOString(),
        isServiceRunning: stats.isServiceRunning,
      };
    } catch (error) {
      throw new Error(`Failed to get cleanup stats: ${error.message}`);
    }
  },
};

module.exports = {
  getConversationCleanupStats,
  CleanupStatsType,
};