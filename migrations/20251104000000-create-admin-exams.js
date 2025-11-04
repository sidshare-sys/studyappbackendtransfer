'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('adminexams', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      examId: { type: Sequelize.INTEGER, allowNull: false },
      adminId: { type: Sequelize.INTEGER, allowNull: false },
      status: { type: Sequelize.ENUM('NOT_STARTED','IN_PROGRESS','COMPLETED'), defaultValue: 'NOT_STARTED' },
      startedAt: { type: Sequelize.DATE, allowNull: true },
      submittedAt: { type: Sequelize.DATE, allowNull: true },
      score: { type: Sequelize.FLOAT, defaultValue: 0 },
      timeTakenSec: { type: Sequelize.INTEGER, allowNull: true },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.NOW }
    });

    await queryInterface.addIndex('adminexams', ['examId']);
    await queryInterface.addIndex('adminexams', ['adminId']);
    await queryInterface.addIndex('adminexams', ['status']);
  },
  async down(queryInterface) {
    await queryInterface.dropTable('adminexams');
  }
};