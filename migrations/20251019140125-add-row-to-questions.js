'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    await queryInterface.addColumn('questions', 'questionIndex', {
      type: Sequelize.INTEGER,
      allowNull: false,
      defaultValue: 1,
      comment: 'Sequential order of question (1-60)'
    });

    // Create unique index on examId and questionIndex
    await queryInterface.addIndex('questions', ['examId', 'questionIndex'], {
      unique: true,
      name: 'exam_question_index_unique'
    });
  },

  down: async (queryInterface, Sequelize) => {
    await queryInterface.removeIndex('questions', 'exam_question_index_unique');
    await queryInterface.removeColumn('questions', 'questionIndex');
  }
};
