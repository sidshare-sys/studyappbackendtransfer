'use strict';

/**
 * Add round2SelectedEmailSent and round2SelectedEmailSentAt to student_email_status
 */

module.exports = {
  async up(queryInterface, Sequelize) {
    // Add boolean column to track if Round 2 Selected email was sent
    await queryInterface.addColumn('student_email_status', 'round2SelectedEmailSent', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });

    // Add timestamp column for when Round 2 Selected email was sent
    await queryInterface.addColumn('student_email_status', 'round2SelectedEmailSentAt', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('student_email_status', 'round2SelectedEmailSentAt');
    await queryInterface.removeColumn('student_email_status', 'round2SelectedEmailSent');
  }
};

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    // Add columns to track Round 2 Selected email
    await queryInterface.addColumn('student_email_status', 'round2SelectedEmailSent', {
      type: Sequelize.BOOLEAN,
      defaultValue: false,
      allowNull: false,
    });

    await queryInterface.addColumn('student_email_status', 'round2SelectedEmailSentAt', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('student_email_status', 'round2SelectedEmailSent');
    await queryInterface.removeColumn('student_email_status', 'round2SelectedEmailSentAt');
  }
};