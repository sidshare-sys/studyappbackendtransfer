"use strict";

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('student_email_status', 'round1FailedEmailSent', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false
    });

    await queryInterface.addColumn('student_email_status', 'round1FailedEmailSentAt', {
      type: Sequelize.DATE,
      allowNull: true
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('student_email_status', 'round1FailedEmailSent');
    await queryInterface.removeColumn('student_email_status', 'round1FailedEmailSentAt');
  }
};