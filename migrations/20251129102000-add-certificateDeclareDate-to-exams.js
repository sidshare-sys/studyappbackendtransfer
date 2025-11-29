'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('exams', 'certificateDeclareDate', {
      type: Sequelize.STRING,
      allowNull: true,
      defaultValue: null,
      comment: 'Admin-declared certificate date stored as raw string'
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('exams', 'certificateDeclareDate');
  }
};

