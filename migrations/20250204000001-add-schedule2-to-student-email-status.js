'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add columns to track second schedule email (Mock Test 2 update)
    await queryInterface.addColumn('student_email_status', 'schedule2EmailSent', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    });

    await queryInterface.addColumn('student_email_status', 'schedule2EmailSentAt', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('student_email_status', 'schedule2EmailSent');
    await queryInterface.removeColumn('student_email_status', 'schedule2EmailSentAt');
  }
};