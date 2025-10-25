'use strict';

module.exports = {
  up: async (queryInterface, Sequelize) => {
    // Remove old index if it exists
    try {
      await queryInterface.removeIndex('questions', 'exam_question_index_unique');
    } catch (error) {
      console.log('Old index exam_question_index_unique not found, skipping...');
    }

    // Rename the column if it exists
    const tableInfo = await queryInterface.describeTable('questions');
    if (tableInfo.questionIndex) {
      await queryInterface.renameColumn('questions', 'questionIndex', 'questionNumber');
    } else {
      console.log('Column questionIndex not found, skipping rename...');
    }

    // Create new unique index (skip if already exists)
    try {
      await queryInterface.addIndex('questions', ['examId', 'questionNumber'], {
        unique: true,
        name: 'exam_question_number_unique'
      });
    } catch (error) {
      console.log('Index exam_question_number_unique already exists, skipping...');
    }
  },

  down: async (queryInterface, Sequelize) => {
    // Remove new index if exists
    try {
      await queryInterface.removeIndex('questions', 'exam_question_number_unique');
    } catch (error) {
      console.log('Index exam_question_number_unique not found, skipping...');
    }

    // Rename column back if exists
    const tableInfo = await queryInterface.describeTable('questions');
    if (tableInfo.questionNumber) {
      await queryInterface.renameColumn('questions', 'questionNumber', 'questionIndex');
    } else {
      console.log('Column questionNumber not found, skipping rename...');
    }

    // Recreate old unique index (skip if exists)
    try {
      await queryInterface.addIndex('questions', ['examId', 'questionIndex'], {
        unique: true,
        name: 'exam_question_index_unique'
      });
    } catch (error) {
      console.log('Index exam_question_index_unique already exists, skipping...');
    }
  }
};
