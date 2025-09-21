'use strict';
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('exams', {
      id: { type: Sequelize.INTEGER, autoIncrement: true, primaryKey: true },
      packageId: { type: Sequelize.INTEGER, allowNull: false },
      title: { type: Sequelize.STRING, allowNull: false },
      examType: { type: Sequelize.ENUM('MCQ','FILL_BLANK','MIXED'), defaultValue: 'MIXED' },
      duration: { type: Sequelize.INTEGER, defaultValue: 30 },
      totalMarks: { type: Sequelize.INTEGER, defaultValue: 0 },
      published: { type: Sequelize.BOOLEAN, defaultValue: false },
      createdAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.NOW },
      updatedAt: { allowNull: false, type: Sequelize.DATE, defaultValue: Sequelize.NOW }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('exam');
  }
};
