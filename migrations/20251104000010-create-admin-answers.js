'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('adminanswers', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      adminExamId: { type: Sequelize.INTEGER, allowNull: false },
      questionId: { type: Sequelize.INTEGER, allowNull: false },
      answer: { type: Sequelize.JSON, allowNull: true },
      isCorrect: { type: Sequelize.BOOLEAN, allowNull: true },
      marksAwarded: { type: Sequelize.FLOAT, defaultValue: 0 },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.NOW }
    });

    await queryInterface.addIndex('adminanswers', ['adminExamId']);
    await queryInterface.addIndex('adminanswers', ['questionId']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('adminanswers');
  }
};