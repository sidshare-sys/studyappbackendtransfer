"use strict";
const bcrypt = require("bcryptjs");

module.exports = {
  async up(queryInterface, Sequelize) {
    const hashedPassword = await bcrypt.hash("SubAdmin@2025", 10);

    await queryInterface.bulkInsert("Admins", [
      {
        username: "TwilightXSubAdmin",
        password: hashedPassword,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Admins", { username: "TwilightXSubAdmin" }, {});
  },
};
