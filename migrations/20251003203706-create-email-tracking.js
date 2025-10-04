'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('EmailTrackings', {
      id: {
        type: Sequelize.INTEGER,
        autoIncrement: true,
        primaryKey: true,
        allowNull: false
      },
      userId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      email: {
        type: Sequelize.STRING,
        allowNull: false
      },
      emailType: {
        type: Sequelize.ENUM('welcome', 'notification', 'reminder', 'bulk'),
        allowNull: false,
        defaultValue: 'welcome'
      },
      subject: {
        type: Sequelize.STRING,
        allowNull: false
      },
      status: {
        type: Sequelize.ENUM('sent', 'failed', 'pending'),
        allowNull: false,
        defaultValue: 'sent'
      },
      sentAt: {
        type: Sequelize.DATE,
        allowNull: false,
        defaultValue: Sequelize.NOW
      },
      errorMessage: {
        type: Sequelize.TEXT,
        allowNull: true
      },
      metadata: {
        type: Sequelize.JSON,
        allowNull: true,
        comment: 'Additional data like batch ID, campaign info, etc.'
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

    // Add indexes for better query performance
    await queryInterface.addIndex('EmailTrackings', ['userId']);
    await queryInterface.addIndex('EmailTrackings', ['email']);
    await queryInterface.addIndex('EmailTrackings', ['emailType']);
    await queryInterface.addIndex('EmailTrackings', ['status']);
    await queryInterface.addIndex('EmailTrackings', ['sentAt']);
    await queryInterface.addIndex('EmailTrackings', ['userId', 'emailType']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('EmailTrackings');
  }
};