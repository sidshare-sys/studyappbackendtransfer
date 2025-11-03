'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('disqualified_students', {
      id: { 
        type: Sequelize.INTEGER, 
        autoIncrement: true, 
        primaryKey: true 
      },
      studentId: { 
        type: Sequelize.INTEGER, 
        allowNull: false,
        references: {
          model: 'users',
          key: 'id'
        },
        onUpdate: 'CASCADE',
        onDelete: 'CASCADE'
      },
      reason: { 
        type: Sequelize.TEXT, 
        allowNull: false 
      },
      isDisqualified: { 
        type: Sequelize.BOOLEAN, 
        defaultValue: true,
        allowNull: false 
      },
      disqualifiedAt: { 
        type: Sequelize.DATE, 
        allowNull: false,
        defaultValue: Sequelize.NOW 
      },
      createdAt: { 
        allowNull: false, 
        type: Sequelize.DATE, 
        defaultValue: Sequelize.NOW 
      },
      updatedAt: { 
        allowNull: false, 
        type: Sequelize.DATE, 
        defaultValue: Sequelize.NOW 
      }
    });

    // Add index for faster queries on studentId
    await queryInterface.addIndex('disqualified_students', ['studentId']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('disqualified_students');
  }
};