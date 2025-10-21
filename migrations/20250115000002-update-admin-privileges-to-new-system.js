'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Update all superadmin accounts to have full new privileges
    await queryInterface.sequelize.query(`
      UPDATE Admins 
      SET privileges = '["manage_users", "manage_exams", "manage_questions", "manage_subjects", "manage_countries", "manage_packages", "view_analytics", "manage_payments", "manage_referrals"]'
      WHERE role = 'superadmin'
    `);

    // Update all regular admin accounts to have basic new privileges
    await queryInterface.sequelize.query(`
      UPDATE Admins 
      SET privileges = '["manage_users", "view_analytics"]'
      WHERE role = 'admin' OR role IS NULL
    `);
  },

  async down(queryInterface, Sequelize) {
    // Revert to old privilege system
    await queryInterface.sequelize.query(`
      UPDATE Admins 
      SET privileges = '["dashboard", "countrypage", "studentpage", "exampackages", "examcountry", "subjectmanagement", "materialspreview", "exampapaermanage", "bulkemail", "referral"]'
      WHERE role = 'superadmin'
    `);

    await queryInterface.sequelize.query(`
      UPDATE Admins 
      SET privileges = '["dashboard", "countrypage", "studentpage", "exampackages", "examcountry", "subjectmanagement", "materialspreview", "exampapaermanage", "bulkemail", "referral"]'
      WHERE role = 'admin' OR role IS NULL
    `);
  }
};