'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('messages', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      conversationId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        comment: 'Links to the Conversations model',
        references: {
          model: 'conversations',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      senderType: {
        type: Sequelize.ENUM('STUDENT', 'ADMIN'),
        allowNull: false,
        comment: 'Type of sender (STUDENT or ADMIN)'
      },
      senderId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        comment: 'Can be studentId or adminId (depending on senderType)'
      },
      messageText: {
        type: Sequelize.TEXT,
        allowNull: false,
        comment: 'The content of the message'
      },
      sentAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW,
        comment: 'Timestamp of the message'
      },
      isRead: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: false,
        comment: 'Tracks if the recipient has seen it'
      },
      messageType: {
        type: Sequelize.ENUM('TEXT', 'IMAGE', 'FILE', 'SYSTEM'),
        allowNull: false,
        defaultValue: 'TEXT',
        comment: 'Type of message content'
      },
      attachmentUrl: {
        type: Sequelize.STRING(500),
        allowNull: true,
        comment: 'URL for file or image attachments'
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });

    // Add indexes
    await queryInterface.addIndex('messages', ['conversationId']);
    await queryInterface.addIndex('messages', ['senderType', 'senderId']);
    await queryInterface.addIndex('messages', ['sentAt']);
    await queryInterface.addIndex('messages', ['isRead']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('messages');
  }
};