'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    // Add country column to exams table
    await queryInterface.addColumn('exams', 'country', {
      type: Sequelize.STRING,
      allowNull: true,
      comment: 'Country for which this exam is applicable'
    });

    // Add class column to exams table
    await queryInterface.addColumn('exams', 'class', {
      type: Sequelize.STRING,
      allowNull: true,
      comment: 'Class/Grade for which this exam is applicable'
    });
  },

  async down(queryInterface, Sequelize) {
    // Remove country column from exams table
    await queryInterface.removeColumn('exams', 'country');
    
    // Remove class column from exams table
    await queryInterface.removeColumn('exams', 'class');
  }
};