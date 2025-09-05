"use strict";

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.createTable("ExamPackages", {
      id: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER,
      },
      name: { type: Sequelize.STRING, allowNull: false },
      description: { type: Sequelize.TEXT, allowNull: true },
      applicableGrades: { type: Sequelize.JSON, allowNull: true },
      subjects: { type: Sequelize.JSON, allowNull: true },
      examType: { type: Sequelize.STRING, allowNull: false },
      questionTypes: { type: Sequelize.JSON, allowNull: true },
      totalQuestions: {
        type: Sequelize.INTEGER,
        allowNull: false,
        defaultValue: 0,
      },
      duration: { type: Sequelize.INTEGER, allowNull: false, defaultValue: 0 },
      markingScheme: { type: Sequelize.JSON, allowNull: true },
      languageOptions: { type: Sequelize.JSON, allowNull: true },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE,
        defaultValue: Sequelize.literal("CURRENT_TIMESTAMP"),
      },
    });
  },
  down: async (queryInterface) => {
    await queryInterface.dropTable("ExamPackages");
  },
};
