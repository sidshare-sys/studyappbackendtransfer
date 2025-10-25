'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('conversations', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      studentId: {
        type: Sequelize.INTEGER,
        allowNull: false,
        comment: 'Links to Users model (the student who started it)',
        references: {
          model: 'Users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      adminId: {
        type: Sequelize.INTEGER,
        allowNull: true,
        comment: 'Links to Admins model (the admin assigned/responding)',
        references: {
          model: 'Admins',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'SET NULL'
      },
      status: {
        type: Sequelize.ENUM('OPEN', 'IN_PROGRESS', 'CLOSED', 'PENDING_STUDENT'),
        allowNull: false,
        defaultValue: 'OPEN',
        comment: 'Current status of the conversation'
      },
      subject: {
        type: Sequelize.STRING(255),
        allowNull: true,
        comment: 'A brief title for the admin side (e.g., "Payment issue - Order #123")'
      },
      lastMessageAt: {
        type: Sequelize.DATE,
        allowNull: true,
        comment: 'For sorting the admin-side chat list'
      },
      priority: {
        type: Sequelize.ENUM('LOW', 'MEDIUM', 'HIGH', 'URGENT'),
        allowNull: false,
        defaultValue: 'MEDIUM',
        comment: 'Priority level for admin triage'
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
    await queryInterface.addIndex('conversations', ['studentId']);
    await queryInterface.addIndex('conversations', ['adminId']);
    await queryInterface.addIndex('conversations', ['status']);
    await queryInterface.addIndex('conversations', ['lastMessageAt']);
    await queryInterface.addIndex('conversations', ['priority']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('conversations');
  }
};