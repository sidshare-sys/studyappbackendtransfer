const { Op } = require('sequelize');

class ConversationCleanupService {
  constructor(models) {
    this.models = models;
    this.isRunning = false;
    this.intervalId = null;
    
    // Run cleanup every hour (3600000 ms)
    this.CLEANUP_INTERVAL = 60 * 60 * 1000; // 1 hour
    
    // Delete conversations closed more than 24 hours ago
    this.DELETION_THRESHOLD = 24 * 60 * 60 * 1000; // 24 hours
  }

  /**
   * Start the automatic cleanup service
   */
  start() {
    if (this.isRunning) {
      console.log('⚠️  Conversation cleanup service is already running');
      return;
    }

    console.log('🧹 Starting conversation cleanup service...');
    console.log(`   - Cleanup runs every ${this.CLEANUP_INTERVAL / (60 * 1000)} minutes`);
    console.log(`   - Deletes conversations closed more than ${this.DELETION_THRESHOLD / (60 * 60 * 1000)} hours ago`);

    this.isRunning = true;
    
    // Run cleanup immediately on start
    this.runCleanup();
    
    // Schedule periodic cleanup
    this.intervalId = setInterval(() => {
      this.runCleanup();
    }, this.CLEANUP_INTERVAL);
  }

  /**
   * Stop the automatic cleanup service
   */
  stop() {
    if (!this.isRunning) {
      console.log('⚠️  Conversation cleanup service is not running');
      return;
    }

    console.log('🛑 Stopping conversation cleanup service...');
    this.isRunning = false;
    
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * Run the cleanup process
   */
  async runCleanup() {
    try {
      console.log('\n🧹 Running conversation cleanup...');
      
      const cutoffTime = new Date(Date.now() - this.DELETION_THRESHOLD);
      console.log(`   Looking for conversations closed before: ${cutoffTime.toISOString()}`);

      // Find conversations that are closed and older than 24 hours
      const conversationsToDelete = await this.models.Conversation.findAll({
        where: {
          status: 'CLOSED',
          closedAt: {
            [Op.lt]: cutoffTime,
            [Op.not]: null
          }
        },
        include: [
          {
            model: this.models.User,
            as: 'student',
            attributes: ['id', 'fullname', 'email']
          }
        ]
      });

      if (conversationsToDelete.length === 0) {
        console.log('✅ No conversations need cleanup');
        return { deleted: 0, conversations: [] };
      }

      console.log(`🗑️  Found ${conversationsToDelete.length} conversations to delete:`);
      
      const deletionResults = [];
      
      for (const conversation of conversationsToDelete) {
        try {
          const conversationInfo = {
            id: conversation.id,
            studentName: conversation.student?.fullname || 'Unknown',
            studentEmail: conversation.student?.email || 'Unknown',
            closedAt: conversation.closedAt,
            subject: conversation.subject || 'No subject'
          };

          // Delete all messages in the conversation first
          const messageCount = await this.models.Message.count({
            where: { conversationId: conversation.id }
          });

          await this.models.Message.destroy({
            where: { conversationId: conversation.id }
          });

          // Delete the conversation
          await conversation.destroy();

          console.log(`   ✅ Deleted conversation ${conversation.id} (${conversationInfo.studentName}) with ${messageCount} messages`);
          
          deletionResults.push({
            ...conversationInfo,
            messageCount,
            deletedAt: new Date()
          });

        } catch (error) {
          console.error(`   ❌ Failed to delete conversation ${conversation.id}:`, error.message);
        }
      }

      console.log(`🎉 Cleanup completed: ${deletionResults.length} conversations deleted`);
      
      return {
        deleted: deletionResults.length,
        conversations: deletionResults
      };

    } catch (error) {
      console.error('❌ Conversation cleanup failed:', error.message);
      throw error;
    }
  }

  /**
   * Get statistics about conversations eligible for cleanup
   */
  async getCleanupStats() {
    try {
      const cutoffTime = new Date(Date.now() - this.DELETION_THRESHOLD);
      
      const eligibleCount = await this.models.Conversation.count({
        where: {
          status: 'CLOSED',
          closedAt: {
            [Op.lt]: cutoffTime,
            [Op.not]: null
          }
        }
      });

      const recentlyClosedCount = await this.models.Conversation.count({
        where: {
          status: 'CLOSED',
          closedAt: {
            [Op.gte]: cutoffTime,
            [Op.not]: null
          }
        }
      });

      return {
        eligibleForDeletion: eligibleCount,
        recentlyClosed: recentlyClosedCount,
        cutoffTime: cutoffTime,
        isServiceRunning: this.isRunning
      };

    } catch (error) {
      console.error('❌ Failed to get cleanup stats:', error.message);
      throw error;
    }
  }

  /**
   * Manual cleanup trigger (for testing or admin use)
   */
  async manualCleanup() {
    console.log('🔧 Manual cleanup triggered...');
    return await this.runCleanup();
  }
}

module.exports = ConversationCleanupService;