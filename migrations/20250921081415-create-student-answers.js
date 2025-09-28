'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('studentanswers', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      studentExamId: { type: Sequelize.INTEGER, allowNull: false },
      questionId: { type: Sequelize.INTEGER, allowNull: false },
      answer: { type: Sequelize.JSON, allowNull: true },
      isCorrect: { type: Sequelize.BOOLEAN, allowNull: true },
      marksAwarded: { type: Sequelize.FLOAT, defaultValue: 0 },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.NOW }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('studentanswer');
  }
};
