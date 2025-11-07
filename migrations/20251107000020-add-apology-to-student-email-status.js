'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add columns to track apology email
    await queryInterface.addColumn('student_email_status', 'apologyEmailSent', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    });

    await queryInterface.addColumn('student_email_status', 'apologyEmailSentAt', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('student_email_status', 'apologyEmailSent');
    await queryInterface.removeColumn('student_email_status', 'apologyEmailSentAt');
  }
};