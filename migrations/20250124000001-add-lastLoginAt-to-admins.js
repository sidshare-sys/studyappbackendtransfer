'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('Admins', 'lastLoginAt', {
      type: Sequelize.DATE,
      allowNull: true,
      after: 'privileges',
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('Admins', 'lastLoginAt');
  },
};