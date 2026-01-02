'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Check if table already exists
    const tableExists = await queryInterface.showAllTables()
      .then(tables => tables.includes('user_fcm_tokens'));
    
    if (!tableExists) {
      await queryInterface.createTable('user_fcm_tokens', {
        id: {
          allowNull: false,
          autoIncrement: true,
          primaryKey: true,
          type: Sequelize.INTEGER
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
        fcm_token: {
          type: Sequelize.STRING(255),
          allowNull: false,
          unique: true
        },
        platform: {
          type: Sequelize.ENUM('android', 'ios'),
          allowNull: false
        },
        device_info: {
          type: Sequelize.TEXT,
          allowNull: true
        },
        is_active: {
          type: Sequelize.BOOLEAN,
          defaultValue: true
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

      // Add indexes only if table was created
      await queryInterface.addIndex('user_fcm_tokens', ['user_id']);
      await queryInterface.addIndex('user_fcm_tokens', ['fcm_token']);
    } else {
      console.log('✅ user_fcm_tokens table already exists, skipping creation');
    }
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.dropTable('user_fcm_tokens');
  }
};