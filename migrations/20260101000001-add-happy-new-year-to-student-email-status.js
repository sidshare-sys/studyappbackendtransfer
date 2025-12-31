'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add columns to track Happy New Year email
    await queryInterface.addColumn('student_email_status', 'happyNewYearEmailSent', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    });

    await queryInterface.addColumn('student_email_status', 'happyNewYearEmailSentAt', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('student_email_status', 'happyNewYearEmailSent');
    await queryInterface.removeColumn('student_email_status', 'happyNewYearEmailSentAt');
  }
};