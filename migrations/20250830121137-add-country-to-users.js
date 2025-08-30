'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('users', 'country', {
      type: Sequelize.STRING,
      allowNull: false,
      defaultValue: 'India',
      after: 'class' 
    });
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('users', 'country');
  }
};
