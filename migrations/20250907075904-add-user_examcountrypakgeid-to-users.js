"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn("users", "user_examcountrypackagid", {
      type: Sequelize.INTEGER,
      allowNull: true,
       after: 'fullname'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn("users", "user_examcountrypackagid");
  },
};
