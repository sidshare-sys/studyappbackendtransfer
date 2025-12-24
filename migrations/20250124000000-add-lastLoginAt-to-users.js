'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'lastLoginAt', {
      type: Sequelize.DATE,
      allowNull: true,
      after: 'schoolId',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('users', 'lastLoginAt');
  },
};