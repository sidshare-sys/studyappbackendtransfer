"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("users", "referralCode", {
      type: Sequelize.STRING(50),
      allowNull: true,
      after:'isPaid'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("users", "referralCode");
  },
};
