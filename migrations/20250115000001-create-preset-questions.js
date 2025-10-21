'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('preset_questions', {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      questionText: {
        type: Sequelize.TEXT,
        allowNull: false,
        comment: 'The user-facing question (e.g., "How do I take a test?")'
      },
      answerText: {
        type: Sequelize.TEXT,
        allowNull: false,
        comment: 'The pre-written answer/response'
      },
      category: {
        type: Sequelize.STRING(100),
        allowNull: false,
        comment: 'Category for filtering (e.g., "Exams", "Payment", "Account")'
      },
      position: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
        comment: 'Order in which to display the preset question'
      },
      isActive: {
        type: Sequelize.BOOLEAN,
        allowNull: false,
        defaultValue: true,
        comment: 'To toggle visibility by the Admin'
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
    await queryInterface.addIndex('preset_questions', ['category']);
    await queryInterface.addIndex('preset_questions', ['position']);
    await queryInterface.addIndex('preset_questions', ['isActive']);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('preset_questions');
  }
};