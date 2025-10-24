'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('exams', 'examDate', {
      type: Sequelize.DATEONLY,
      allowNull: true,
      comment: 'Date when the exam is scheduled'
    });
    
    await queryInterface.addColumn('exams', 'examTime', {
      type: Sequelize.STRING(20),
      allowNull: true,
      comment: 'Time when the exam is scheduled (12-hour format with AM/PM)'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('exams', 'examDate');
    await queryInterface.removeColumn('exams', 'examTime');
  }
};