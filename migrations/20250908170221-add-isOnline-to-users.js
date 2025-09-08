"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("users", "isOnlineExam", {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
      after: "class", // MySQL only, safe to keep; ignored in Postgres
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("users", "isOnlineExam");
  },
};
