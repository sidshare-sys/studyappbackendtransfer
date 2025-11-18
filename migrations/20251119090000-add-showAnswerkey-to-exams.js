"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("exams", "showAnswerkey", {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      comment: "Controls whether to show the answer key for the exam",
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("exams", "showAnswerkey");
  },
};