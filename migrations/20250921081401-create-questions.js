'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('questions', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      examId: { type: Sequelize.INTEGER, allowNull: false },
      questionText: { type: Sequelize.TEXT, allowNull: false },
      questionType: { type: Sequelize.ENUM('MCQ','FILL_BLANK'), allowNull: false },
      options: { type: Sequelize.JSON, allowNull: true },
      correctAnswer: { type: Sequelize.JSON, allowNull: false },
      marks: { type: Sequelize.FLOAT, defaultValue: 1 },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.NOW }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('question');
  }
};
