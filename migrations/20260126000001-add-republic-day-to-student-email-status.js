'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add columns to track Republic Day email
    await queryInterface.addColumn('student_email_status', 'republicDayEmailSent', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    });

    await queryInterface.addColumn('student_email_status', 'republicDayEmailSentAt', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('student_email_status', 'republicDayEmailSent');
    await queryInterface.removeColumn('student_email_status', 'republicDayEmailSentAt');
  }
};