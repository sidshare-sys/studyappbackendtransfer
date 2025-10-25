"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    // Update existing TwilightX admin to superadmin with full privileges
    await queryInterface.sequelize.query(`
      UPDATE Admins 
      SET 
        role = 'superadmin',
        privileges = '["manage_users", "manage_exams", "manage_questions", "manage_subjects", "manage_countries", "manage_packages", "view_analytics", "manage_payments"]'
      WHERE username = 'TwilightX'
    `);
  },

  async down(queryInterface, Sequelize) {
    // Revert TwilightX admin back to regular admin
    await queryInterface.sequelize.query(`
      UPDATE Admins 
      SET 
        role = 'admin',
        privileges = '["manage_users", "view_analytics"]'
      WHERE username = 'TwilightX'
    `);
  },
};