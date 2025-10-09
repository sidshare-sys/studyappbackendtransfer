"use strict";
const bcrypt = require("bcryptjs");

module.exports = {
  async up(queryInterface, Sequelize) {
    const hashedPassword = await bcrypt.hash("TwilightX@2025", 10);

    await queryInterface.bulkInsert("Admins", [
      {
        username: "TwilightX",
        password: hashedPassword,
        role: "superadmin",
        privileges: JSON.stringify([
          "manage_users",
          "manage_exams", 
          "manage_questions",
          "manage_subjects",
          "manage_countries",
          "manage_packages",
          "view_analytics",
          "manage_payments"
        ]),
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.bulkDelete("Admins", { username: "TwilightX" }, {});
  },
};
