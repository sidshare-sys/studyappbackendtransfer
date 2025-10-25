'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('exams', 'examCategory', {
      type: Sequelize.ENUM('mock', 'mock2', 'round-1', 'round-2'),
      allowNull: false,
      defaultValue: 'mock'
    });

    await queryInterface.addColumn('exams', 'classId', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 1,
      comment: 'Class for which this exam is intended'
    });

    await queryInterface.addColumn('exams', 'totalQuestions', {
      type: Sequelize.INTEGER,
      defaultValue: 60
    });

    await queryInterface.addIndex('exams', ['packageId']);
    await queryInterface.addIndex('exams', ['classId']);
    await queryInterface.addIndex('exams', ['examCategory']);
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeColumn('exams', 'examCategory');
    await queryInterface.removeColumn('exams', 'classId');
    await queryInterface.removeColumn('exams', 'totalQuestions');
    await queryInterface.removeIndex('exams', ['packageId']);
    await queryInterface.removeIndex('exams', ['classId']);
    await queryInterface.removeIndex('exams', ['examCategory']);
  }
};