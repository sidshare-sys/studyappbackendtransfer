'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Create inbox_messages table
    await queryInterface.createTable('inbox_messages', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      title: {
        type: Sequelize.STRING(100),
        allowNull: false
      },
      content: {
        type: Sequelize.TEXT('long'),
        allowNull: false
      },
      created_by_admin_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'Admins',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      target_type: {
        type: Sequelize.ENUM('specific_users', 'all_users', 'filtered_users'),
        allowNull: false
      },
      target_criteria: {
        type: Sequelize.JSON,
        allowNull: true
      },
      auto_expire: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      expire_days: {
        type: Sequelize.INTEGER,
        allowNull: true
      },
      expires_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      is_deleted: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // Create inbox_message_recipients table
    await queryInterface.createTable('inbox_message_recipients', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      message_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'inbox_messages',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      user_id: {
        type: Sequelize.INTEGER,
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      is_delivered: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      delivered_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      is_read: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      read_at: {
        type: Sequelize.DATE,
        allowNull: true
      },
      is_deleted_by_admin: {
        type: Sequelize.BOOLEAN,
        defaultValue: false
      },
      created_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP')
      },
      updated_at: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal('CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP')
      }
    });

    // Add indexes for better performance
    await queryInterface.addIndex('inbox_messages', ['created_by_admin_id']);
    await queryInterface.addIndex('inbox_messages', ['target_type']);
    await queryInterface.addIndex('inbox_messages', ['expires_at']);
    await queryInterface.addIndex('inbox_message_recipients', ['message_id']);
    await queryInterface.addIndex('inbox_message_recipients', ['user_id']);
    await queryInterface.addIndex('inbox_message_recipients', ['is_read']);
    await queryInterface.addIndex('inbox_message_recipients', ['is_delivered']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('inbox_message_recipients');
    await queryInterface.dropTable('inbox_messages');
  }
};