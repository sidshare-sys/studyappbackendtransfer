'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.addColumn('subjects', 'grade', {
      type: Sequelize.INTEGER,
      allowNull: false,
      after:'description'
    });

  
  },

  async down(queryInterface, Sequelize) {
    await queryInterface.removeColumn('subjects', 'grade');
   
  }
};
