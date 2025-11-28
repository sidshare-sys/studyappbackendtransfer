'use strict';

/**
 * Add stage3InstructionsEmailSent and stage3InstructionsEmailSentAt to student_email_status
 */

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('student_email_status', 'stage3InstructionsEmailSent', {
      type: Sequelize.BOOLEAN,
      allowNull: false,
      defaultValue: false,
    });

    await queryInterface.addColumn('student_email_status', 'stage3InstructionsEmailSentAt', {
      type: Sequelize.DATE,
      allowNull: true,
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('student_email_status', 'stage3InstructionsEmailSentAt');
    await queryInterface.removeColumn('student_email_status', 'stage3InstructionsEmailSent');
  }
};

